# Flexible film restored with a grey back

- Restored world-space cloth simulation and the original .4-unit pull range. The film is no longer rigidly parented to the projector; all free rows can bend, while the original two pinned rows stay attached.
- Pin motion is updated inside the fixed 120 Hz solver loop, with a 4-radian/second input ceiling. This avoids frame-sized attachment jumps without suppressing cloth inertia.
- A contact plane beneath the housing prevents free particles entering the mechanism; depenetration also corrects previous positions to avoid storing a repeated collision impulse.
- Continuous surface/material regions retained, so photos and the grey strip use identical border samples. No separate photo sheets to intersect.
- Both sides render, with a single plain-grey backside shader applied consistently to strip and photo materials. No mirrored photos on the back. Browser verified a grey reverse view and visible bending during forward/reverse turns, with no shader errors.
- Photo zoom remains 5.5%, synchronized with the selected link and orange reel/text effects. Browser selection reached 1.0542 during easing toward 1.0550.
- npm run check:film passes .4-unit-range pulls, zero border gaps across 144 shared samples, independent world-space motion (peak deviation 3.1179 units from a rigidly carried sheet), recovery after full and reverse turns, exact pins, and no collapsed triangles. After settling, drift over two seconds was .0163 units over a 6.25-unit sheet; this allows natural cloth relaxation rather than demanding a rigid idle pose.
- npm run check:physics and production build passed. The solver integration, damping, gravity and constraint constants remain unchanged. Full cloth self-collision is not implemented.

Published https://dcut-projector.vercel.app/. Live HTML matches /assets/index-Dslig9zj.js. Deployment dpl_DFFXWBfYoTwwzo7kqLcCASt6i4uS; Vercel project rushing-ridge-xz21puy in Honeybun Hank. Live selection reached 1.0542 during the 5.5% zoom easing.

Public browser verification: a turn visibly bent the film independently of the housing; the reverse view was plain grey across all material regions. Reloading restored the front view, and selecting the second pane retained its 5.5% zoom. No console or shader errors.
