# Projector revision — 2026-11-19

- Inspected the supplied Vercel reference in the browser: dark, pixelated, faceted metal with small multicolor DCUT lettering.
- Replaced the standalone reel with a complete projector: twin reels, lamp housing, vent grille, focus barrel and optical lens, front controls, feed rollers, feet, and film exit.
- Retained the same vertical film geometry, simulation, attachment, damping, drag limits and spin timing. Before/after SHA-256 files match for src/ribbon-physics.js and src/film.js; scene changes for this revision only switch the model factory/import.
- Current calm-physics checks pass: 343 particles; negligible idle drift; restrained response; settling; fixed pins; moving anchors; identical results at 30/60 Hz rendering. See calm-physics-check.json.
- Browser screenshot confirms projector and all four film surfaces render in the game-style stage. Screenshot: projector-preview.jpg.
- Final production build passed. The existing Three.js bundle-size advisory remains. Nothing was deployed.
