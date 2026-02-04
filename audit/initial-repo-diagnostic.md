# 1. Project identity
- **What exists**: A Vite + React single-page game app with all runtime in the browser. Entry points are [`index.html`](index.html:1) and [`index.tsx`](index.tsx:1) bootstrapping [`App.tsx`](App.tsx:1). **Label:** Acceptable as-is.
- **How to run locally**: Local dev expects Node + npm and the Vite dev server from [`package.json`](package.json:1). **Label:** Acceptable as-is.
- **Build step**: Build runs TypeScript + Vite and outputs to [`docs/`](vite.config.ts:9) for GitHub Pages. **Label:** Acceptable as-is.
- **Interaction model**: Movement supports keyboard (WASD/arrow keys) and click/tap on the minimap; manual actions are button + input. That implies desktop/laptop first, but tablets can still interact via tap on UI elements. **Label:** Teaching moment.

# 2. Runtime assumptions
- **Environment variables/build-time injection**: No runtime environment variable access in the client code; API key is provided at runtime via UI input and passed directly to the Gemini client. The README instructs a `.env.local` key, which is not reflected in the client. **Label:** Fix now (documentation mismatch). Refer to [`README.md`](README.md:1) and [`App.tsx`](App.tsx:1).
- **Client-only runtime**: All logic is client-side, including AI calls via the Gemini JS SDK, with no server. That makes GitHub Pages compatible, but assumes browser network access to Google’s API and CDNs. **Label:** Acceptable as-is. See [`services/geminiService.ts`](services/geminiService.ts:1) and [`index.html`](index.html:1).
- **Tooling expectations**: Node + npm for install/build, Vite for dev/build. No Codespaces-specific assumptions. **Label:** Acceptable as-is. See [`package.json`](package.json:1).
- **Tablet/restricted environments**: The app depends on external CDNs (Tailwind, fonts, background images) and Google’s API endpoint; restricted networks will break visuals and AI narration. **Label:** Teaching moment. See [`index.html`](index.html:1) and [`services/geminiService.ts`](services/geminiService.ts:1).

# 3. AI / API usage and value
- **Provider**: Gemini via the JS SDK dependency [`@google/genai`](package.json:11) and the service wrapper in [`services/geminiService.ts`](services/geminiService.ts:1). **Label:** Acceptable as-is.
- **API key sourcing/storage**: Key is entered in the menu UI and held in React state; it is not persisted between refreshes. This enforces BYOK, but does not implement the localStorage persistence option. **Label:** Teaching moment. See [`App.tsx`](App.tsx:1).
- **BYOK clarity**: README suggests `.env.local` usage, which conflicts with the BYOK-only requirement. **Label:** Fix now. See [`README.md`](README.md:1).
- **Gameplay value**: AI generates narrative and suggested actions, but core mechanics (movement, detection, win/lose, key acquisition) are deterministic and local. AI is not required for the player to move, win, or lose; it primarily adds atmosphere and flavor. **Classification:** Optional enhancement. **Label:** Acceptable as-is. See [`App.tsx`](App.tsx:1) and [`services/geminiService.ts`](services/geminiService.ts:1).

# 4. Deployment readiness (GitHub Pages)
- **Build output location**: Vite is configured to emit to [`docs/`](vite.config.ts:9), matching GitHub Pages “main /docs” expectations. **Label:** Acceptable as-is.
- **Assets and base path**: [`vite.config.ts`](vite.config.ts:1) sets `base: './'`, which is correct for Pages subpaths. Built assets should resolve correctly on a project site. **Label:** Acceptable as-is.
- **Need to commit build output**: The repo does not include a committed [`docs/`](docs:1) directory. Manual Pages deploy requires running the build and committing the generated files. **Label:** Fix now.
- **Potential static asset gaps**: [`index.html`](index.html:1) references `/index.css`, but no file is present in the repository. This may result in a 404 for that stylesheet at runtime (though the app currently relies on CDN Tailwind and inline styles). **Label:** Teaching moment.

# 5. Security and leakage (pragmatic)
- **Secrets in repo**: No API keys or secrets are embedded in source or config. The only key usage is in-memory at runtime. **Label:** Acceptable as-is. See [`App.tsx`](App.tsx:1).
- **Misleading setup guidance**: README instructs an `.env.local` key, which would encourage storing a secret in a file that could accidentally be committed, and is not actually consumed by the app. **Label:** Fix now. See [`README.md`](README.md:1).

# 6. Code health (high level)
- **Monolithic component**: [`App.tsx`](App.tsx:1) handles UI, game loop, AI calls, and world state in a single component. It’s functional for a student project but makes future debugging harder. **Label:** Teaching moment.
- **AI/network resilience**: The Gemini service has retry/backoff and a fallback response, which is robust for demo reliability. **Label:** Acceptable as-is. See [`services/geminiService.ts`](services/geminiService.ts:1).
- **Game loop intensity**: The 400ms tick rate and frequent state updates may feel heavy on low-power devices. **Label:** Teaching moment. See [`App.tsx`](App.tsx:1).

# 7. Teaching implications
- **What will confuse a student next**: The mismatch between README guidance and actual BYOK runtime flow is the top source of confusion. **Label:** Fix now. See [`README.md`](README.md:1) and [`App.tsx`](App.tsx:1).
- **What will block sharing/presentation**: Lack of committed build output in [`docs/`](docs:1) and reliance on external CDNs/AI endpoints when presenting on restricted networks. **Label:** Fix now (build output), Teaching moment (network reliance).
- **What to fix now vs teach later**: Fix the README and ensure a manual build to [`docs/`](docs:1) before presentation. Leave architecture refactors and performance tuning as teaching moments. **Label:** Fix now for documentation/build; Teaching moment for refactor/perf.
