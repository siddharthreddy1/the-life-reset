# Free deployment guide

## Recommended target: Cloudflare Pages

The application should be a static Vite build. Cloudflare Pages has a free plan, subject to current platform limits and terms. Check current limits before a public launch.

Official links:
- Cloudflare Pages: https://pages.cloudflare.com/
- Cloudflare Vite guide: https://developers.cloudflare.com/pages/framework-guides/deploy-a-vite3-project/
- GitHub: https://github.com/

## 1. Run locally

From the project root:

```bash
npm install
npm run dev
```

Open the local URL printed by Vite, commonly `http://localhost:5173`.

## 2. Verify production build

```bash
npm run build
npm run preview
```

The build output should be in `dist/`. Fix all errors before deployment.

## 3. Create GitHub repository

1. Sign in at https://github.com/
2. Create a new repository named `the-life-reset`.
3. Public is convenient for a community project, but do not commit personal user data.
4. Initialize/push the code using Antigravity's Git integration or the Git commands it provides.

Typical commands, if needed:

```bash
git init
git add .
git commit -m "Build The Life Reset"
git branch -M main
git remote add origin https://github.com/YOUR_USERNAME/the-life-reset.git
git push -u origin main
```

Replace `YOUR_USERNAME` with your GitHub username. If Git is already initialized or a remote exists, inspect it before running these commands; do not overwrite an existing remote.

## 4. Connect Cloudflare Pages

1. Sign in at https://dash.cloudflare.com/
2. Open **Workers & Pages**.
3. Choose **Create application** / **Create** and select **Pages** (the UI wording may change).
4. Connect GitHub and authorize the repository.
5. Select `the-life-reset`.

Build settings for a standard Vite app:

| Setting | Value |
|---|---|
| Framework preset | Vite |
| Build command | `npm run build` |
| Build output directory | `dist` |
| Root directory | `/` |
| Environment variables | None required |

Deploy.

## 5. Verify public deployment

After deployment:
- Open the provided `*.pages.dev` URL.
- Test the landing page and all main routes.
- Refresh a nested route directly.
- Test mobile layout.
- Create a sample reflection and refresh to verify local persistence.
- Test JSON export and import.
- Verify that no personal data is sent to a backend.
- Test in a private/incognito window to confirm a clean first-use experience.

## 6. Updates

When the app is connected to GitHub, pushing changes to the configured production branch normally triggers a new deployment. Verify the deployment status in Cloudflare.

## 7. Alternative: GitHub Pages

If choosing GitHub Pages instead:
- Configure Vite's `base` to the repository path where required.
- Configure the build/deploy workflow.
- Ensure SPA routes work with the selected routing strategy.
- Follow current GitHub Pages documentation: https://docs.github.com/pages

## Cost and privacy notes

- A `pages.dev` subdomain avoids buying a domain.
- Free tiers have limits and terms that may change.
- Each user's journal data is local to their browser/device. Hosting the static app does not create cloud sync or shared accounts.
- Users should export backups if they need to move data between devices.
