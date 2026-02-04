import { GoogleGenAI, Type, Schema } from "@google/genai";
import { SYSTEM_PROMPT } from "../constants";
import { GameStateResponse } from "../types";

const responseSchema: Schema = {
  type: Type.OBJECT,
  properties: {
    narrative: { type: Type.STRING },
    dylan_proximity: { type: Type.INTEGER },
    game_status: { type: Type.STRING, enum: ["PLAYING", "CAUGHT", "ESCAPED"] },
    suggested_actions: { type: Type.ARRAY, items: { type: Type.STRING } },
    inventory_update: { type: Type.STRING, nullable: true },
  },
  required: ["narrative", "dylan_proximity", "game_status", "suggested_actions"],
};

export class GeminiService {
  private chatSession: any;
  private ai: GoogleGenAI | null = null;

  constructor() {
    // Initialized lazily via initialize(apiKey)
  }

  initialize(apiKey: string) {
    this.ai = new GoogleGenAI({ apiKey });
  }

  isInitialized() {
    return !!this.ai;
  }

  startNewGame() {
    if (!this.ai) {
      throw new Error("Gemini AI not initialized. Please provide an API Key.");
    }
    
    this.chatSession = this.ai.chats.create({
      model: "gemini-3-flash-preview",
      config: {
        systemInstruction: SYSTEM_PROMPT,
        responseMimeType: "application/json",
        responseSchema: responseSchema,
      },
    });
  }

  async sendAction(action: string, context: string): Promise<GameStateResponse> {
    if (!this.chatSession) {
       // Auto-start if missing (shouldn't happen if flow is correct, but safe fallback if key exists)
       if (this.ai) {
         this.startNewGame();
       } else {
         throw new Error("Game session not started");
       }
    }

    const message = `
CONTEXT:
${context}

PLAYER ACTION:
"${action}"
      `.trim();

    return this.retryWithBackoff(async () => {
      const result = await this.chatSession.sendMessage({
        message: message,
      });

      const text = result.text;
      if (!text) throw new Error("No text returned");
      return JSON.parse(text) as GameStateResponse;
    });
  }

  private async retryWithBackoff<T>(fn: () => Promise<T>, retries = 3, delay = 1000): Promise<T> {
    try {
      return await fn();
    } catch (error: any) {
      // Check for Quota/Rate Limit (429) or Service Unavailable (503)
      const isRateLimit = error.status === 429 || error.code === 429 || (error.message && error.message.includes('429'));
      const isServerOverload = error.status === 503 || error.code === 503;

      if (retries > 0 && (isRateLimit || isServerOverload)) {
        console.warn(`Gemini API Rate Limit hit. Retrying in ${delay}ms...`);
        await new Promise(resolve => setTimeout(resolve, delay));
        return this.retryWithBackoff(fn, retries - 1, delay * 2);
      }

      console.error("Gemini API Error:", error);
      
      // Fallback response to prevent app crash
      return {
        narrative: "The shadows are too thick... (Connection lost. Please wait a moment and try again.)",
        dylan_proximity: 50,
        game_status: "PLAYING",
        suggested_actions: ["Wait", "Check connection"],
        inventory_update: null
      } as unknown as T;
    }
  }
}

export const geminiService = new GeminiService();
