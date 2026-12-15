# Pre-exhibition validation — no APK required
1. Open root in the configured Unity 6 editor with Android modules; resolve Package Manager errors. No editor compile test has been run remotely.
2. Confirm Console has zero script/shader compilation errors; run Solar Drift > 0 - Validate project (no build). Review warnings, including missing VO.
3. Create/open the experience scene using the Solar Drift menu. Play in editor: start, move, brake, boost near a planet, scan, select both experiments, answer correctly, open map, enter advanced and cosmic labs, return and reset with F9.
4. Verify backing panels, texture seam and orientation, cloud motion, ring alpha, readable Thai glyphs/line wrapping, captions, audio crossfade. Check for null exceptions on repeated openings and resets.
5. In Quest Link play mode if supported, validate OpenXR hand tracking, controller fallback, finger alignment, no accidental flight while pinching the menu, head tracking loss, seated comfort, reset behavior, and 72 Hz frame budget. Verify actual headset presence events before relying on automatic reset; app suspension may prevent the 30-second timer from running.
6. Before exhibition, import licensed Thai VO clips and review pronunciation, levels, subtitles and science. Device performance, final APK and sustained public-use tests are separate gates.

## V2 regression tests
- Start each 5/10/15/free session; verify elapsed time, target routing, timer expiry while in a lesson, score debrief and restart.
- Confirm low simulated energy limits speed only in timed modes, Comfort setting works, focus loss stops flight, and no repeated stats writes on debrief.
- Test all 15 science topics and all three choices; compare gravity, inverse square and inverse cube values; verify normalized orbital integration, lunar light orientation and redshift direction.
- Visit Earth/Mars/Jupiter field sites, complete three gaze targets and confirm bonus record once; verify reset.
- Check LOD transitions, stereo shader compilation, Thai text, screenshot output path, and Quest frame timing. No APK or runtime claim until tested.

### V2.1
Verify ASTRA prompt priority, cooldown, no overlapping planet narration, captions when clips are absent, and operator settings across restart. Validate headset presence before relying on auto reset. Test quiz feedback and timeout. Settings are local to the device, not a secure staff-only dashboard.
