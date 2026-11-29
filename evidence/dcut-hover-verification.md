# Equal-size menu and orange hover

- All four links share one calculated font size; the narrowest available side determines the size for the whole set. No label wraps.
- Checked at desktop 1280x720: all four 56.32px. Phone 390x844: all four 11.5468px in the sampled moving-frame layout, all within the viewport.
- Spinning SVG film reel reserved before left labels and after right labels; hidden when inactive without shifting text.
- Orange letter overlay reveals left to right in 220ms; mouse hover and keyboard focus use the same effect.
- Verified the right reel became fully visible and its transform changed while animation was running. No browser console errors.
- Minimum link height 44px. Reduced-motion preference disables spinning and transitions.
- Production build passed. Physics, photographs and routes unchanged.

Published and verified at https://dcut-projector.vercel.app/. Live HTML matches /assets/index-CR4NSCD8.js. Deployment dpl_82NtB3qWsTYoU2bjnq5nFaKeteN2; Vercel project turbo-bamboo-41lgwps in Honeybun Hank.
