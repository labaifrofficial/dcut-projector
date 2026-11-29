# Full-screen film room — 2026-11-28

- Replaced the home page's header, hero, project index and footer with a single full-viewport 3D stage and small in-scene controls.
- Added large blue stacked game-menu links inspired by the supplied screenshot. Pane hover/click opens WATCH VIDEO / VIDEOS / ABOUT / CONTACT. Desktop menus anchor near the selected pane; small-screen menus stay open until an explicit choice/close.
- Added a guard against a new hover overlay capturing the same click that opened it. Real pointer click on the first film pane remained on the scene with its menu open.
- Downloaded 20–30 second previews from the four user-supplied public YouTube videos. Encoded 512x288 H.264, 24 fps, no audio, approximately 10 seconds each. Metadata and sources are in fullscreen-media-sources.json. Full video routes use the original YouTube IDs and direct YouTube links.
- Browser confirmed all four loops playing simultaneously: readyState 4, muted, loop true and progressing timestamps. Loops remained playing during rotation and menu interaction; navigating to a full-video page paused all four; returning resumed all four.
- Fourth pane correctly opened the Nostalgia full-video route/YouTube source. Arrow keys switched selected panes; Escape closed without reopening; explicit close restored focus to Reset.
- Mobile tested at 390x844: document scrollWidth 390 and scrollHeight 844; no outer home-page sections; persistent menu visible after idle. Screenshots: fullscreen-menu-mobile.jpg, fullscreen-scene-mobile.jpg. Desktop menu screenshot: fullscreen-menu-desktop.jpg. Temporary viewport override reset.
- `npm run build` and `node scripts/check_assets.mjs` passed; final build log and asset-check results saved separately. Existing Three.js chunk advisory remains.
- Approved physics sources src/ribbon-physics.js and src/film.js exactly match the saved SHA-256 checks; gravity, damping, constraints, anchor, drag limits, spin timing and collision projection are preserved.

Not verified on physical phones or Safari. Continuous playback is paused when the tab/scene is hidden. The Play previews button offers a gesture retry if a browser blocks autoplay. Contact details remain unset.
