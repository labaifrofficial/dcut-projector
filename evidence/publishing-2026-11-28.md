# GitHub and Vercel publishing — 2026-11-28

- Created private repository https://github.com/labaifrofficial/dcut-projector and pushed the complete source, sample media, Blender assets, and validation records to main.
- Added .nvmrc / Node 22 engine selection, Vercel Vite build configuration, npm physics-check command, secret/local-metadata ignore rules and collaborator setup instructions. No app or physics implementation changes.
- Build passed. Vercel's temporary-deploy builder also installed/builds successfully under Node 22, with no npm audit vulnerabilities reported.
- Uploaded the build via official Vercel CLI, then claimed the deployment permanently into the existing Honeybun Hank workspace. Renamed the project dcut-projector and added the production domain dcut-projector.vercel.app.
- Project: https://vercel.com/honeybun-hank/dcut-projector
- Project ID: prj_zPc4UlvWkMrWe3OUBHCgTJkmgl6x
- Deployment ID: dpl_abmGpY5AEbJqcyPdCmJTy5h8vMEW
- Public unauthenticated HTTPS check returned 200 at https://dcut-projector.vercel.app/.
- Live browser page displays the projector portfolio, four project links, reset/spin controls and navigation. The live sample preview reached readyState 4, played muted, and advanced past 2 seconds. Screenshot: published-site-2026-11-28.jpg.
- The approved solver/surface files match the original SHA-256 check.
- No friend invitation sent: user chose to invite the friend themselves.
- Automatic GitHub-to-Vercel deployment is NOT connected. The browser is signed into a different GitHub account from the repository owner. The initial deployment is direct; Git integration can be connected later.
- Browser file upload was unavailable without changing Chrome extension file access; extension permissions were not modified. CLI device authorization remained disabled; that attempt was cancelled. The supported temporary-deploy-and-claim flow completed instead.
