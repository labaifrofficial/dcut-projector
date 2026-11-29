# Continuous film and selected-photo zoom

## Defects addressed
The former photo patches used a different tessellation and a normal offset above the base ribbon. Under deformation those layers could intersect. Photos and surrounding film are now nonoverlapping material regions of one continuous mesh, with shared boundary samples.

The solver now operates in projector coordinates; rotation transforms the housing and film together instead of moving the pins around world-space cloth. This removes rotational twisting at the attachment. The upper eight particle rows cannot be grabbed, lower pulls are capped at .18 units, yaw speed at 1.2 radians/sec and pitch speed at .3 radians/sec. The existing cloth integrator, damping, gravity and constraints are retained.

## Verification
- npm run check:film passed: 1200 stress steps, 144 shared border samples, maximum seam gap zero, minimum triangle area .00061765, pinned anchors exact, finite positions.
- Existing npm run check:physics passed.
- Production build passed.
- Browser: forceful 455px turn showed an intact attachment and continuous photos from the back/angled view. A 415px across / 460px upward lower-film pull recovered cleanly. No console errors.
- Phone 390x844: all four links visible and in bounds.
- Selection: Gallery zoom advanced to 1.0550 while the other three stayed at 1.0000; deselection returned all to 1.0000. Uses a 5.5% contained photo zoom with smoothing, synchronized via one selection callback with the orange text and spinning reel. Reduced motion skips the tween.

Full cloth self-collision is not implemented; bounded grabbing and a protected top prevent the demonstrated user-driven folding mode.

## Published verification
https://dcut-projector.vercel.app/ serves the verified build (/assets/index-BIPUWcBr.js). Deployment dpl_4caaTQT638GEeiT1jyEBEySPTecP, Vercel project quick-basin-m1jxdwm in Honeybun Hank. Previous project retained for rollback. Clicking the second photo in the public browser selected only that pane and zoomed it to 1.0550; the other three remained at 1.0000. No console errors.
