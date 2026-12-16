# Solar Drift VR — ล่องอวกาศระบบสุริยะ
Unity 6 / OpenXR prototype for Meta Quest 3S (standalone Android), free exploration, no joystick walking.

## Run
1. Clone this repository. Open the root in Unity Hub with Unity 6000.0.66f2 and Android Build Support / SDK / NDK / OpenJDK.
2. Let Package Manager resolve packages. In Project Settings > Player > Active Input Handling select Input System Package (New) or Both; restart if required.
3. Choose Solar Drift > 1 - Create or open experience. Press Play for desktop preview (WASD, Q/E, right mouse look, Space brake).
4. Choose Solar Drift > 2 - Set Android player settings. Under XR Plug-in Management > Android enable OpenXR. Under OpenXR enable Meta Quest Support, add Oculus Touch Controller Profile and enable Hand Tracking. Fix all relevant Project Validation errors. Verify OpenXR is initialized on startup.
5. Solar Drift > 3 - Build Quest APK. With Quest developer mode enabled and USB debugging authorized: adb install -r Builds/SolarDrift.apk. Open via Unknown Sources. Test seated, with guardian enabled.
   
## VR controls
- One controller: hold Grip and point in the direction of desired movement; release for gradual damping.
- Bare hands: pinch index finger and thumb, point hand in travel direction. Release to slow. Both hands active = brake; controller primary button also brakes.
- Head rotation comes only from tracking. Max translation speed 2.8 scene m/s, no forced rotation.
- Approach a planet surface within 4 m to trigger narration; leave beyond 9 m to fade and re-arm. Only one voice can play at a time. Ambient audio attenuates by surface distance.
- The nine destinations include the Sun and all eight planets. Visit counter increments on approach.
   
## Content
Visuals are procedural approximations until surface textures are imported. Orbit model uses approximate real orbital periods/eccentricity/inclination and compressed display distances, arbitrary initial phases, accelerated time. It is not a real-time ephemeris or accurate scale simulation. Synthetic background audio represents suit/sonification, not sound propagating in space.
Thai VO scripts: docs/narration-th.json. Import recorded files in Assets/Resources/Audio/VO or optionally run python -m pip install edge-tts then python tools/generate_vo.py (requires network; review service/voice usage terms and audio quality). The runtime is offline once clips are imported. No prerecorded VO, real surface maps or APK are included yet. English prototype HUD pending Thai font/shaping.
   
## Test before use
- Unity compile / package resolution and Android OpenXR validation.
- Desktop movement, star field, approach and exit each destination, missing-VO behavior.
- Quest controller / hand tracking, tracking loss, both-hand brake, boundary and collision, recentering.
- With recorded clips: no overlapping VO, fade at distance, replay after exit.
- Confirm stable 72 Hz or better on actual hardware, comfort and audio levels; tune before public exhibition.
   
References: docs/ASSETS.md; Unity OpenXR Meta Quest setup: https://docs.unity.com/en-us/engine/6000.0/manual/xr/configuring-project-for/meta-quest-develop

## V0.2 visual upgrade
13 imported 2K textures, celestial sky, Earth night lights and independent clouds, Saturn ring alpha, approximate atmospheric rims and solar corona. Android ASTC import. See docs/ASSETS.md. No APK built; compile and headset performance remain untested.

## Relative diameter gallery
Desktop Tab or right controller secondary button toggles a separate comparison of the Sun and eight planets, scaled using mean diameters (Earth = 0.12 scene metres). Spacing is illustrative, not astronomical. Flight is disabled while comparing. Bare-hand toggle not implemented yet.

## V0.3 discovery missions
Approach within 4.5 scene metres, slow down below 0.7 m/s and look at a body for 3 seconds to scan. Answer by looking at an option for 2 seconds, or look away from the panel for 3 seconds to dismiss. Each correct answer awards 100 XP, once per destination. All nine discoveries complete the challenge. Thai Sarabun font included under OFL; shaping and text size require Unity/device testing. Thruster visual/audio feedback is synthetic. See docs/GAMEPLAY.md. No APK built.

Bonus moons: Moon, Io, Europa and Titan with imported maps, orbital periods, synchronous rotation and Thai facts displayed when nearby and looking toward them. These are bonus observations, not extra XP requirements. Model distances are compressed.

## V0.4 interactive astronomy lab
Each main destination now has two gaze-controlled science observations before its quiz: solar energy, Mercury temperatures, Venus greenhouse effect, eclipse geometry, Martian water clues, Jovian storms, Saturn ring particles, Uranus axial tilt and Neptune wind. These are schematic educational visualizations. No APK built.

## V0.5 cinematic exploration
Stationary observation-bay briefing, gaze start, EVA glove-shaped procedural hardware, illustrative sparse asteroid belt, comet dust/ion tails, solar magnetic loop and final 900 XP debrief. Start again or continue exploring. Optional intro/complete clips use Audio/VO/intro and Audio/VO/complete. No APK or headset test. The phenomena are illustrative, not ephemeris data.

## V0.6 navigation and soundscape
M (desktop), left controller secondary button or left thumb/little-finger pinch held 0.65 seconds toggles the world-space map and discovery log. Gaze at a planet name for 1.3 seconds to select a target, then gaze at Return to flight. Wrist indicator gives heading; HUD gives scene distance. Completed missions unlock facts in the log. Hold Shift (desktop), trigger with flight input (controller), or middle-finger pinch (hands) for boost; capped at 5.5 m/s only far from bodies, reduced near them. Original procedural two-layer music fades by region and ducks under narration/lessons. No APK built or hardware validation.

## V0.7 advanced observatory
Open Navigation and gaze at the advanced observatory option. Four optional interactive stations: vacuum free fall on Earth/Moon/Mars (2 m, constant surface g), orbital time controls for Earth and Neptune, eclipse alignment, and a schematic event horizon/accretion disk. All models are isolated from flight and main mission scores. Gaze at controls for 1.3 s; return via the menu or navigation gesture. No ray-traced gravitational lensing or full orbital physics. No APK built.

## V0.8 beyond the solar system
Advanced observatory now includes a second menu with four optional exhibits: two six-stage stellar evolution paths (including an illustrative supernova), exoplanet transit/brightness curve, a schematic barred spiral galaxy and approximate solar location, and four light travel distances. Use gaze for 1.3 seconds. No forced flight, no actual telescope hardware or ray tracing. All diagrams are educational approximations. No APK built.

## V0.9 exhibit polish
Shared 96x48 surface sphere, subtle solar texture motion, dark instrument backings, tracked finger capsules (controller fallback), operator F9 restart, and optional automatic reset after 30 seconds of explicitly reported headset absence. The reset is deferred until the headset reports presence and app focus. Unknown presence does not trigger it. Boost deceleration uses previous velocity. No APK built; all changes require Unity/device validation.

### V0.9 readiness tools
Solar Drift > 0 - Validate project (no build) checks required resources and reports missing recordings. Planet narration text is bundled; timed captions serve as a fallback if recordings are absent, and are not word-synchronized. See docs/QA-CHECKLIST.md. No paid speech service used and no APK built.

### Quest command-line build (Unity 6000.3.28f1)
Use `Unity -batchmode -nographics -quit -projectPath <project> -buildTarget Android -executeMethod SolarDrift.QuestBatch.Build -logFile build.log`. The script creates XR settings, enables Quest, Touch, hand tracking and composition layers, creates the scene, validates assets and builds `Builds/SolarDrift.apk` with Android ARM64/IL2CPP/Vulkan. The editor and package versions were aligned with the installed Unity 6.3 environment. Test on the headset separately.

## V2 foundation
Offline ASTRA prompts, free or timed 5/10/15-minute sessions, target routing, simulated suit energy and oxygen timer, real mission debrief and anonymous local aggregate records. Comfort and photo hooks are available for additional menus. No cloud AI or new recorded voice files. Device testing pending.

### V2 Science Center
15 optional gaze-controlled experiments with three selectable states, comfort speed setting and screenshot request, accessible from Navigation. Observe at least two choices to record a bonus discovery. Relative diameter gallery is available in free exploration to prevent pausing timed sessions. These are schematic educational demos, not full simulations. Device screenshot behavior untested.

### V2 rendering and EVA side missions
Three shared globe LOD levels (96x48,48x24,24x12), approximate ocean reflection and moving gas bands. Optional gaze-based repair/sample/signal tasks near Earth/Mars/Jupiter record bonus discoveries. Workbench panel anchored during interaction. These are stylized educational tasks, not physical repair, and graphics need Quest profiling.

### V2 science accuracy and awards
Rank tiers and local badge flags, normalized two-body gravity integration using velocity Verlet for orbit lab, and exhibit-specific light direction for lunar model. Lunar phase view is a diagram of Earth-Moon-Sun geometry, not a rendered terrestrial view. No device compile verification for V2 yet.

## V2.1 presentation and ASTRA
Offline priority prompt queue (optional imported clips, caption fallback), quiz feedback, low energy/proximity/time warnings, and local operator settings for comfort, ASTRA audio and automatic reset (off/30/60 seconds). Open Navigation > Science Center > Operator settings. The phase prompts track discovery count rather than a scripted six-chapter story. No recorded VO added in this commit.

### Source preflight
GitHub Actions runs a license-independent source asset check. `python3 tools/preflight.py` checks textures, required XR package entries and Thai narration scripts, warning on missing clips. It is not C# or shader compilation. Optional VO generation now includes ASTRA prompts and preserves existing recordings; use only with permitted speech service terms. APK workflow still requires Unity CI credentials.

## Nakhon Sawan exhibition adaptation
Start directly in open space, no cockpit or mandatory start panel. Set the next session duration in Operator settings. Navigation > select destination > inspect structure opens optional native Unity four-mode planet observatory. See docs/NAKHON-SAWAN-ADAPTATION.md. All geometry is schematic, and headset validation is pending.

### Observatory audio and imagery
Uses the pinned reference's ten Thai destination MP3s and welcome, original Cosmic Drift music and NASA deep star map. Venus shows the cloud-top map (old surface asset retained). Settings allow auto narration and music level. Planet inspector includes manual replay. Caption summaries are not verbatim. Attribution in docs/ASSETS.md.
