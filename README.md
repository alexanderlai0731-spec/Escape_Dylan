<div align="center">
<img width="1200" height="475" alt="GHBanner" src="https://github.com/user-attachments/assets/0aa67016-6eaf-458a-adb2-6e31a0763ed6" />
</div>

# Escape Dylan: Detention

## How to play (no setup required)
- Open the published GitHub Pages link and click **ENTER CAMPUS**. The game starts immediately.
- AI narration is **optional**. If you add a Gemini API key in the menu, you’ll get extra flavor text. The game still runs without it.

## Optional AI narration (BYOK)
- Add a Gemini API key in the menu screen. The key is saved in your browser’s localStorage only.
- No environment variables or server setup are required.

## Run locally (for development)
**Prerequisites:** Node.js

1. Install dependencies:
   `npm install`
2. Start the dev server:
   `npm run dev`

## Manual GitHub Pages deploy (main /docs)
1. Build the project:
   `npm run build`
2. Commit the generated `docs/` folder.
3. In GitHub: **Settings → Pages → Deploy from a branch**.
4. Select **Branch: main** and **/docs**.
5. Save.
