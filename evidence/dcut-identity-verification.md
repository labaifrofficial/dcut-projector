# DCUT identity revision

- Replaced the hover menu with four always-visible extruded buttons, alternating left/right/left/right: Who's DCUT, Music Videos, Gallery, What's Next.
- Reframed home and introduction around DCUT as filmer/videographer. Collaborator Fenix Darko remains secondary on Music Videos pages only.
- Home has zero video elements and no Fenix text. No collaborator imagery is used in home panes. DCUT photos are still required from the user; neutral DCUT cards are explicit interim artwork.
- Four pane image hooks support aspect-preserving cover cropping with configurable focal points. Gallery will use the same selected photos once supplied.
- Reels turn at 0.14 and 0.11 rad/s; browser observed angle change from -0.6089 to -3.0660. Lens glass emits light and a soft cone renders without shader errors in the inspected browser console.
- Existing gravity, damping, constraints, collision, anchor and drag limits preserved. The src/ribbon-physics.js SHA-256 matches the approved original. Visible pane height increased 6%, retaining centers; divider gaps decrease 13.3%. Deformation math is unchanged.
- Desktop and 390x844 phone layout inspected: all four buttons visible, in bounds and in alternating order. Introduction and Gallery navigation exercised. Build passed.
- Photos/portrait selection remain pending; no actual person photographs have been invented or substituted.

## Final supplied-photo revision
- All 11 requested photographs located, including the two moved to Downloads/dcut. Four selected panes and seven separate gallery images; no duplicates between those sets.
- Restored oversized blue word-only navigation with no background, border, box shadow or connector lines. Alternating left/right order and always-visible behavior retained.
- Local gallery route rendered seven images. Build passed; browser console had no errors.

Published https://dcut-projector.vercel.app/ via dcut-portraits (Honeybun Hank). Deployment dpl_7tfHokipQYFmzrG1s4iy4mFSzj44. Live HTML matches the verified production build. Previous dcut-film-room project retained for rollback.
