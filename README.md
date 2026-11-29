# DCUT interactive portfolio

Collaborative design prototype, prepared for GitHub and Vercel. Blender 5.3.0 (Apple Silicon) is installed in `/Applications/Blender.app`; Homebrew also added the `blender` command. The original folder was empty. This is a separate prototype; the supplied reference website is not modified.

## Shared project links

- Live demo: https://dcut-projector.vercel.app/
- Public GitHub source: https://github.com/labaifrofficial/dcut-projector
- Vercel dashboard: https://vercel.com/honeybun-hank/turbo-banyan-2f3ufop
- Invite a collaborator: https://github.com/labaifrofficial/dcut-projector/settings/access

The current Vercel project is turbo-banyan-2f3ufop in Honeybun Hank. The earlier dcut-projector project is retained for rollback. The public dcut-projector.vercel.app domain now serves this full-screen release. Releases are uploaded directly and claimed permanently into the workspace. Automatic GitHub deployment is not connected: the browser's GitHub sign-in is a different account from the repository owner. Connect the `labaifrofficial/dcut-projector` repository in Vercel Git settings later to enable that workflow. Pushing GitHub changes alone does not currently update the live site.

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
- Four DCUT image panes with permanent alternating navigation; four selected DCUT photographs; the other seven supplied images are in Gallery.
- Four real links are always visible and support touch, pointer and keyboard navigation.
- Project detail, Work, Studio, and Contact routes using hash URLs, so static hosting does not require route rewrites.
- YouTube full-video players on project pages, keyboard links, visible focus, responsive layout, and reduced-motion handling for the spin control.
- Four short loops from the YouTube videos provided for this revision: Fenix Darko — Fake Handshakes, Wake Up, Main Topic, and Nostalgia. Source links and clip timing are in evidence/fullscreen-media-sources.json. The earlier synthetic sample files remain as archived assets.

## DCUT identity and persistent frame navigation

The portfolio is for DCUT, a filmer/videographer. The home page has one permanently visible, oversized word-only link per frame: Who's DCUT (left), Music Videos (right), Gallery (left), What's Next (right). The links track their corresponding moving frames and work with pointer, touch and keyboard navigation; hovering is no longer required.

Fenix Darko is a collaborator, not the site's subject. His supplied music videos remain in the Music Videos section with secondary artist labels; no video element or Fenix imagery is loaded into the home-page panes. `panes` in `src/projects.js` defines the separate home-page images and destination links.

Eleven supplied photos are optimized as JPEG assets in public/photos. Four selected images are assigned in src/projects.js; the seven remaining photos form the separate gallery array. Optional focal values control cover cropping without stretching photographs. Buttons retain the original blue word-only treatment without boxes.

Projector reels now rotate slowly, and the optical lens has a constant light source and soft light cone. The effect adds no wind, flicker or force to the film. Reduced-motion settings skip automatic reel rotation. The physics solver remains byte-for-byte unchanged. Visible panes now measure 2.464 by 1.4 units, with thin .1-unit inter-frame bands. The new width and front-facing attachment configure the existing solver without changing its deformation algorithm, damping or forces.

## Traditional projector and calm physics

The current viewer uses a complete traditional projector built in `src/projector.js`: two reels, a vented lamp housing, sideways projection lens with focus rings, mechanical controls, feet, multicolor pixel lettering, and a film exit joining the vertical ribbon. Reel geometry and the film leader are in `src/reel.js`. Its muted metal, nearest-filtered textures, low-resolution rendering and dark scanline display take visual cues from https://web-v4-seven.vercel.app/.

The original camera `.blend` and GLB remain intact as earlier artwork, but the current scene does not load that camera. Edit `src/projector.js` to change the projector body and `src/reel.js` to change its reels. Blender → GLB remains an option for replacing it with a finished custom model later; the historical export instructions below describe the original camera, not a live source for this reel.

`src/ribbon-physics.js` simulates the hanging film with 343 particles, stretch/shear/bend constraints, gravity, and strong damping at fixed 120 Hz steps. There is **no wind or other ambient forcing**, and the Wind/Wave controls have been removed. The film rests at idle. Direct pulls use the original 0.4-unit range. The first two solver rows remain pinned, with the rest free to bend. The cloth is solved in world coordinates, so it retains momentum while the projector turns. Anchor movement is stepped at 120 Hz with a 4-radian/second input limit. A contact plane below the housing prevents free particles entering the mechanism and removes stored penetration impulses. Full cloth self-collision is not implemented.

Drag the projector/background to rotate. A small film pull produces restrained movement. Four permanent word-only links navigate to Who’s DCUT, Music Videos, Gallery and What’s Next. Reset/Spin controls, the drag hint and top-right descriptive text were removed at the user’s request.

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

## Larger portrait film

Shared geometry lives in src/film-layout.js. The ribbon is 2.8 units wide, centered at x=0 with its exit on the front face at z=.74. Photos fill 88% of the width and are 1.4 units tall; the 1.5-unit pitch leaves a .1-unit divider. This increases photo area by about 85% relative to the prior panes. Individual cover crops zoom toward DCUT, and the renderer pixel ratio cap is 1.25 for clearer photographs. The existing physics solver, damping and forces are unchanged; only the configured ribbon width and attachment placement changed.

## Continuous film and selection emphasis

Photos and the surrounding strip now share one tessellated surface with material regions rather than overlapping meshes. Shared boundary samples eliminate the gaps caused by separately tessellated photo overlays. Turning the projector moves the pins through world space; the sheet remains independent and flexible. The continuous surface is retained to prevent seams without rigidly parenting the cloth to the viewer. `npm run check:film` stress-tests full surface coverage, shared border continuity, pinned anchors and noncollapsed triangles under repeated bounded grabs, plus independent motion and recovery after full/reverse turns. `npm run check:physics` checks the underlying solver.

Hovering or focusing a frame link synchronizes its orange text/reel effect with a 5.5% ease-in photo zoom inside that same pane. The texture returns smoothly on deselection; reduced-motion preferences skip the tween.

Photo and strip materials now render a plain grey backside using the same shader rule across every material region. Front photographs, the 5.5% selection zoom and the existing orange text/reel effects remain.

## Hidden beam signatures and film-back message

The grey reverse carries the exact message "shhhh its a secret..." in the locally bundled Nothing You Could Do handwriting with a loose underline. The original phrase "luv leek, bbabymoses and glxck were here" now appears only inside the projector's light cone when it points to screen-left. Lettering is fixed on the wall in world space. A per-fragment light-cone mask reveals only the portions the moving beam actually illuminates; the writing never translates or rotates with the projector. Both textures use the same bundled handwriting font. The film-back message uses global film UVs so it bends continuously with the sheet and stays independent of front-photo zoom. Physics, contact, selection zoom and navigation settings are unchanged.
