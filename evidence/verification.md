# Local verification — 2026-11-19

- Official Homebrew cask installed Blender 5.3.0 for Apple Silicon in /Applications/Blender.app. Command-line version and background run verified.
- Blender generated and saved the editable .blend and exported GLB successfully. Sandbox denied a nonessential thumbnail-cache write; both project outputs were saved. A Blender desktop launch was requested successfully, but native window inspection timed out, so the editing viewport was not visually verified.
- `node scripts/check_assets.mjs` passed: glTF 2, 2,443,924 bytes, 185 meshes, 49,996 triangles; all four named video frames have UVs and their media files exist. See asset-check.json.
- Final `npm run build` passed with Vite 6.4.6. Build output is dist/. The 594 KB uncompressed Three.js scene chunk triggers a bundle-size advisory; it is dynamically loaded separately from page navigation. See build.txt.
- Local HTTP preview returned 200 at http://127.0.0.1:5173/.
- In-app Chromium browser loaded the exported camera and sample posters without console errors in the inspected log snapshot.
- Pointer drag changed the view from front to back; reset restored it; full-spin button visibly rotated the assembly.
- All four preview videos reached readyState 4 and played muted. Observed nonzero playback times: After hours 1.00 s; Electric dreams 2.20 s; In the cut 1.70 s; Blue hour 0.40 s. Switching active previews paused the preceding video.
- Keyboard focus on project links triggered previews, and Enter opened the After hours project page.
- Work gallery, Studio, Contact, and Blue hour detail navigation inspected; native detail video controls and readyState 4 confirmed. Contact accurately states that it is not connected.
- Responsive layout visually inspected at 390 × 844; camera, navigation, controls, and film links fit. Browser viewport override reset after testing. This does not prove physical iOS/Android touch or autoplay compatibility.
- Desktop preview saved as desktop-preview.jpg.

Not verified: physical-device touch/two-tap behavior, Safari/iOS video restrictions, simulated WebGL failure, production media hosting/CORS, hosting deployment, or a client domain. Content and footage are samples. No site was published.
