# Changelog (Teaching Edition)

This is a beginner-friendly summary of what changed and **why**. It’s written to teach someone who is brand new to coding.

## 1) The game now starts instantly
**What changed**
- The menu no longer blocks you until you enter an API key. You can click **ENTER CAMPUS** immediately.

**Where**
- Main screen logic in [`App.tsx`](App.tsx:1).

**Why it matters**
- For a demo or class showcase, you don’t want a setup step to stop the game from starting.

---

## 2) AI is optional (flavor only)
**What changed**
- The AI key field is still available, but it’s optional. If no key is provided, the game simply skips AI narration.

**Where**
- Optional AI logic in [`App.tsx`](App.tsx:1).
- A tiny helper in [`services/geminiService.ts`](services/geminiService.ts:1) to check whether AI is ready.

**Why it matters**
- This avoids errors and makes the game playable **even without** an API key.

---

## 3) Key storage is local (BYOK only)
**What changed**
- If you **do** enter a Gemini API key, it is saved in your browser’s `localStorage`, which only exists on your device.
- The key is **not** stored in the code or the repository.

**Where**
- Local storage usage in [`App.tsx`](App.tsx:1).

**Why it matters**
- This is safe for a student project and avoids accidentally leaking keys.

---

## 4) README now matches real usage
**What changed**
- The README now says **“no setup required”** to play.
- It explains that AI is optional.
- It explains how to publish on GitHub Pages using `main /docs`.

**Where**
- Documentation in [`README.md`](README.md:1).

**Why it matters**
- New users can understand the project without extra instructions.

---

## 5) Build output created for GitHub Pages
**What changed**
- `npm run build` was run, and the output is in the `/docs` folder.

**Where**
- Build settings in [`vite.config.ts`](vite.config.ts:1).

**Why it matters**
- GitHub Pages can serve the game directly from `main /docs` without extra steps.

---

## 6) Small cleanup to keep the build green
**What changed**
- Removed unused icon imports and unused parameters.

**Where**
- UI file cleanup in [`App.tsx`](App.tsx:1).
- Background component cleanup in [`components/EnvironmentBackground.tsx`](components/EnvironmentBackground.tsx:1).
- Mini-map component cleanup in [`components/MiniMap.tsx`](components/MiniMap.tsx:1).

**Why it matters**
- TypeScript fails the build when unused variables exist. Cleaning them avoids build errors.

---

## Summary for the student
- You can **share the link** and the game starts immediately.
- AI is **extra flavor** and never required.
- Deployment to GitHub Pages is **manual but straightforward**.

If you want to learn more later, you can explore how the game talks to the AI in [`services/geminiService.ts`](services/geminiService.ts:1).
