# Deployment Notes

This project is configured to be deployed to GitHub Pages using the `/docs` folder strategy.

## 1. Install Dependencies
Run the following command to install the required packages:
```bash
npm install
```

## 2. Build the Project
Run the build script to generate the production files in the `docs/` folder:
```bash
npm run build
```
This command will:
- Compile TypeScript files.
- Bundle the application using Vite.
- Output the `index.html` and assets into a folder named `docs` in the project root.

## 3. Deploy to GitHub Pages
1. Push the entire project (including the new `docs/` folder) to your GitHub repository.
2. Go to your repository **Settings**.
3. Navigate to the **Pages** section (sidebar).
4. Under **Build and deployment** -> **Source**, select **"Deploy from a branch"**.
5. Under **Branch**, select `main` (or your default branch) and select the `/docs` folder.
6. Click **Save**.

Your app should be live shortly!
