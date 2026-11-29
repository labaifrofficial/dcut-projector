# DCUT interactive portfolio

Collaborative design prototype, prepared for GitHub and Vercel. Blender 5.3.0 (Apple Silicon) is installed in `/Applications/Blender.app`; Homebrew also added the `blender` command. The original folder was empty. This is a separate prototype; the supplied reference website is not modified.

## Shared project links

- Live demo: https://dcut-projector.vercel.app/
- Public GitHub source: https://github.com/labaifrofficial/dcut-projector
- Vercel dashboard: https://vercel.com/honeybun-hank/dcut-film-room
- Invite a collaborator: https://github.com/labaifrofficial/dcut-projector/settings/access

The current Vercel project is dcut-film-room in Honeybun Hank. The earlier dcut-projector project is retained for rollback. The public dcut-projector.vercel.app domain now serves this full-screen release. Releases are uploaded directly and claimed permanently into the workspace. Automatic GitHub deployment is not connected: the browser's GitHub sign-in is a different account from the repository owner. Connect the `labaifrofficial/dcut-projector` repository in Vercel Git settings later to enable that workflow. Pushing GitHub changes alone does not currently update the live site.

## Open and run

The current projector is authored in `src/projector.js`, with its reels in `src/reel.js`. Open `blender/dcut-camera.blend` in Blender to edit the preserved original camera model.

```sh
git clone https://github.com/labaifrofficial/dcut-projector.git
cd dcut-projector
nvm install
nvm use
npm ci
npm run dev
```

Open the Local address printed by Vite (normally http://127.0.0.1:5173). Stop the server with Control-C. To build a static release: `npm run build`; to inspect that build: `npm run preview`. Do not open index.html directly from Finder: GLB and video loading need an HTTP server.

## Recommended stack

Blender → glTF binary (.glb) → Three.js, with Vite for the website. Node 18.20.6 already existed; this starter uses compatible Vite 6.4.6 and Three.js 0.181.2 as recorded in package-lock.json. The shared project and Vercel deployment target Node 22, selected by .nvmrc and package.json. The original build was developed on Node 18; application/physics code is unchanged.

Three.js is enough for this small portfolio. If the eventual site has a larger React content system, keep the same model and media contract and use React Three Fiber + Drei; a React rewrite is not required for the current interactions.

Blender creates geometry and materials. The website creates video textures, pointer interactions, routing, and accessible links. Exporting an animation or a render alone cannot provide those browser interactions. Videos deliberately remain outside the GLB so they can stream and change independently.

## Included

- Traditional game-style projector with a vertical, gently responsive film ribbon. Original editable Blender camera starter retained as earlier artwork.
- Original camera export retained in `public/models/dcut-camera.glb` (approximately 2.3 MB); not loaded by the current projector viewer.
- Four independently named, UV-mapped screen meshes: `VideoFrame_01` to `VideoFrame_04`. The current projector viewer generates its own deforming screens at runtime.
- Unlimited horizontal drag rotation; limited vertical tilt; a full-turn spin button; reset view.
- Four muted MP4 preview loops play continuously while the film room is visible. Hovering opens navigation; it does not control playback. Leaving the scene or hiding the tab pauses loops, and returning resumes them.
- Touch: tap a frame to open its game menu, then choose an option. Numbered frame controls also support keyboard focus, arrow keys, and Escape.
- Project detail, Work, Studio, and Contact routes using hash URLs, so static hosting does not require route rewrites.
- YouTube full-video players on project pages, keyboard links, visible focus, responsive layout, and reduced-motion handling for the spin control.
- Four short loops from the YouTube videos provided for this revision: Fenix Darko — Fake Handshakes, Wake Up, Main Topic, and Nostalgia. Source links and clip timing are in evidence/fullscreen-media-sources.json. The earlier synthetic sample files remain as archived assets.

## Full-screen film room

The entire home page is the 3D space: no surrounding header, hero, project grid, or footer. A small brand mark and in-scene controls remain. The large blue game-menu typography follows the provided visual reference. Hover/tap a pane to reveal WATCH VIDEO / VIDEOS / ABOUT / CONTACT; menus follow the selected pane on desktop and use a persistent overlay on small screens. The first pane click cannot accidentally activate a link which has just appeared underneath the pointer.

All four supplied-video previews loop continuously and independently, including while a menu is open or the projector rotates. Playback pauses only when the scene/tab is hidden. If a browser blocks muted autoplay, the Play previews control provides a user-gesture retry. Full-length films play in YouTube's native embed, with direct source links as a fallback.

The preview loops use the 20–30 second section of each supplied video, encoded as lightweight MP4 rather than GIF to keep four simultaneous panes efficient. The approved simulation and deformation sources are unchanged, verified by the saved SHA-256 checks.

## Traditional projector and calm physics

The current viewer uses a complete traditional projector built in `src/projector.js`: two reels, a vented lamp housing, sideways projection lens with focus rings, mechanical controls, feet, multicolor pixel lettering, and a film exit joining the vertical ribbon. Reel geometry and the film leader are in `src/reel.js`. Its muted metal, nearest-filtered textures, low-resolution rendering and dark scanline display take visual cues from https://web-v4-seven.vercel.app/.

The original camera `.blend` and GLB remain intact as earlier artwork, but the current scene does not load that camera. Edit `src/projector.js` to change the projector body and `src/reel.js` to change its reels. Blender → GLB remains an option for replacing it with a finished custom model later; the historical export instructions below describe the original camera, not a live source for this reel.

`src/ribbon-physics.js` simulates the hanging film with 343 particles, stretch/shear/bend constraints, gravity, and strong damping at fixed 120 Hz steps. There is **no wind or other ambient forcing**, and the Wind/Wave controls have been removed. The film rests at idle. Direct pulls are limited to 0.4 world units, rotation is slower, and motion settles promptly. Approximate reel collision is included; full cloth self-collision is not.

Drag the projector/background to rotate. A small film pull produces restrained movement. Hover or tap a frame to open the menu. Choose WATCH VIDEO to open that film, or VIDEOS / ABOUT / CONTACT for navigation. Reset restores the pose, and Spin gives one slow full turn. Reduced-motion preferences skip the animated spin.

`src/film.js` generates subdivided film/video surfaces from the same particles. Previews deform with the ribbon; raycasting follows the updated geometry. Video and project data remain in `src/projects.js`.

Run `node scripts/check_physics.mjs` for pin stability, negligible idle drift, restrained impulses, settling, moving anchors and frame-rate independence. Current results: `evidence/calm-physics-check.json`. Older verification files describe earlier design iterations.

## Replace the sample work

Edit `src/projects.js` with client-approved titles, descriptions, video URLs, poster URLs, and contact address. Put local MP4s/JPGs under `public/videos/`. Maintain the four item order to match the named meshes, or extend both the model and project list together.

Use H.264 MP4 (yuv420p), muted short loops, with `faststart`. Current clips are 512 x 288, 24 fps, approximately 10 seconds each, without audio. Full-video pages use the YouTube IDs in src/projects.js; these pages keep the original player controls and source links. Remote video hosting must permit cross-origin access; set `video.crossOrigin='anonymous'` before setting its source and configure the media server's CORS headers. YouTube/Vimeo page URLs cannot be used as Three.js video textures.

Contact is intentionally unconnected until a real address is supplied. Replace the contact copy before client launch.

## Original Blender camera editing and export

1. Open `blender/dcut-camera.blend`. The file includes a material-preview workspace. Use a three-button mouse or the Blender View menu to orbit/frame the model; trackpad preference changes can be made in Blender Preferences → Input if desired.
2. Edit camera geometry/materials freely. Keep the video planes separate and preserve the exact mesh names above. Their front faces point toward the lens side, and their UVs fill each screen.
3. Use Principled BSDF materials. Bake procedural looks to textures for a production model; arbitrary Blender shaders do not transfer to glTF.
4. Apply scale and needed modifiers on an export copy. Export File → Export → glTF 2.0 → glTF Binary (.glb), +Y Up, with the model meshes selected. Export applied modifiers; avoid including lights/cameras unless intentionally used by the web scene.
5. Replace `public/models/dcut-camera.glb`, reload the site, and test all four screens plus rotation from front and back.

To regenerate the original starter (overwrites BOTH starter model files, so save any edited artwork elsewhere first):

```sh
blender --background --python blender/build_camera.py
```

The generator does not modify global Blender preferences or install add-ons. No Blender-to-AI bridge is necessary for this pipeline.

## Before a client launch

This remains a prototype with sample content, even when hosted for sharing. Next work: approve projector art direction and branding; supply cleared client videos, credits, contact details, and final page content; check Safari/iOS and Android touch/autoplay behavior on physical devices; optimize mesh draw calls and compressed geometry/textures as needed; validate video hosting/CORS and performance; review the build-tool baseline and choose a final client domain. Current external web fonts need an internet connection (system fallbacks are provided); self-host approved fonts for deployment if desired.

The static build output is `dist/`, suitable for ordinary static hosting after those checks. Deployment settings are in vercel.json. The initial shared site is deployed directly; automatic GitHub-to-Vercel deployments are not connected. A future Vercel Git connection can build this repository and publish dist/.

The projector revision preserves the approved film physics exactly. `evidence/projector-physics-before.sha256` and `evidence/projector-physics-after.sha256` match for both the solver and deforming film surface.

## Working with a friend

The GitHub repository is public, so anyone can view, clone, or fork it. To let a friend push changes directly to this repository, add them as a collaborator under repository Settings → Collaborators. No account credentials or environment secrets are required to run this prototype.

Create a branch for changes, run `npm ci`, `npm run dev`, `npm run build`, and `npm run check:physics`, then open a pull request. Keep the approved film behavior in `src/ribbon-physics.js` and `src/film.js` unchanged unless a physics change is requested.

Vercel settings: framework Vite, install `npm ci`, build `npm run build`, output `dist`, Node 22. No environment variables are needed. The repository uses hash routes, so no rewrite rules are required. GitHub access and Vercel team membership are separate; a GitHub collaborator can work locally without a paid Vercel team seat.
