# Stationary wall clue

- Names are fixed at world position (-5.6, 2.26, 0), with fixed rotation. The update loop changes only the inverse-projector lighting matrix.
- Removed the beam-following position/orientation updates and global angle fade. The shader masks each letter fragment by its actual location inside the moving cone, including a soft edge. This reveals portions of stationary writing as the light sweeps.
- Node rotation check passed: wall position and quaternion stayed identical at 0, pi +/- .12, pi +/- .3, pi and 2pi. The clue centre was unlit at 0/2pi, lit at pi, and unlit when the beam missed it.
- Browser checked illuminated writing, then turned the projector off the clue; the letters stayed at their fixed location and disappeared as the light moved away. No console errors.
- Film-back secret, physical film, navigation and photo zoom retained. Build passed.

Published https://dcut-projector.vercel.app/. Live HTML matches /assets/index-DaWOPjuw.js. Deployment dpl_CKBvRZ6ArSdJ4kvs9bRv8dPWYfuV; Vercel project nimble-gorge-ik8vgye in Honeybun Hank.

Public browser checks: writing hidden before the beam reached the wall, fully visible when aimed onto it, and partially hidden after a small turn. Full and partial screenshots show the same fixed lettering positions. No console/shader errors.
