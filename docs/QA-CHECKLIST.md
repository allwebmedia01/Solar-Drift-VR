# Pre-exhibition validation — no APK required
1. Open root in the configured Unity 6 editor with Android modules; resolve Package Manager errors. No editor compile test has been run remotely.
2. Confirm Console has zero script/shader compilation errors; run Solar Drift > 0 - Validate project (no build). Review warnings, including missing VO.
3. Create/open the experience scene using the Solar Drift menu. Play in editor: start, move, brake, boost near a planet, scan, select both experiments, answer correctly, open map, enter advanced and cosmic labs, return and reset with F9.
4. Verify backing panels, texture seam and orientation, cloud motion, ring alpha, readable Thai glyphs/line wrapping, captions, audio crossfade. Check for null exceptions on repeated openings and resets.
5. In Quest Link play mode if supported, validate OpenXR hand tracking, controller fallback, finger alignment, no accidental flight while pinching the menu, head tracking loss, seated comfort, reset behavior, and 72 Hz frame budget. Verify actual headset presence events before relying on automatic reset; app suspension may prevent the 30-second timer from running.
6. Before exhibition, import licensed Thai VO clips and review pronunciation, levels, subtitles and science. Device performance, final APK and sustained public-use tests are separate gates.
