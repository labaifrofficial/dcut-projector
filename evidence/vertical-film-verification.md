# Vertical film physics verification — 2026-11-19

Implemented a vertical world-space ribbon attached beneath the GLB camera. The original Blender/GLB assets are preserved; their rigid film is replaced in the web scene. Deforming film and video meshes share a position-based solver with gravity, damping, stretch/shear/bend constraints, ambient wind and camera attachment inertia. Approximate body/reel/lens collisions are included; full film self-collision is not.

Automated physics checks passed (physics-check.json): 585 particles, 3,142 constraints; pins remain exact; equilibrium structural strain < 3.4%; impulse produces 2.62 units of swing, decaying to 0.0027 after settling; moving-root/pull/wind stress remains finite; 30 vs 60 Hz render accumulators produce identical particle positions at fixed simulation steps.

Browser checks:
- Vertical ribbon and four stacked landscape video frames render.
- Wave film changes live particle positions and visibly bends the strip.
- Pointer pull/release visibly folds, twists and swings the film; release exits the held state without navigation.
- Clicking the orange After hours frame on the deforming mesh opens its project route.
- Keyboard project focus plays Electric dreams (readyState 4, nonzero currentTime), retaining existing preview behavior.
- Wind toggle, Wave film, Reset view and Spin 360 controls are present.
- Phone layout checked at 390x844; bottom ribbon no longer overlaps control text after framing adjustment.
- Desktop checked at 1280x1000; screenshots saved as vertical-film-desktop.jpg and vertical-film-mobile.jpg. Temporary viewport override reset.
- No errors in the inspected browser console snapshot.
- Final production build passed (build.txt). Existing Three.js chunk-size advisory remains.

Physical iOS/Android touch and performance remain unverified. No deployment occurred.
