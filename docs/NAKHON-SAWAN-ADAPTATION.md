# Nakhon Sawan exhibit adaptation — 16 Dec 2026
Baseline backup: backup/pre-nakhon-sawan-20261216 at 93997453caac5f938f0adf3a6d2ed049661b2802.
Reference: allwebmedia01/Space-Mission-VR at e7a3da714b19725e9c93a574a72c2c845bc3d52a; web-preview v26. Live URL HTTP 200 checked from authorized Windows machine; no headset render verified.
- index.html/style.css: dark glass panel, Thai institution text, optional UI, destination list and four layer levels.
- app.js: overview/focus groups, schematic orbits, textured bodies, selection, time speed and audio queue.
- xr.js/xr-navigation.js: stationary head pose, ray interaction, bounded drift, trackball rotation, floating panel.
- structure-labels.js: layer names, details, colored leaders, separation and isolation.
- hand.js: opt-in local webcam MediaPipe; native Unity XR Hands retained instead.
- ambience.js: mute/volume/ducking; reference audio assets 10 destination clips, welcome/tutorial and ambient composition. Source README identifies user-provided MP3s and original synthesized music; actual clip content not independently transcribed.
Current Unity project: Unity 6000.3.28f1, OpenXR 1.16.1, XR Hands 1.7.3, XR Management 4.6.1, Input System 1.20.1, Meta OpenXR 2.3.2, Android ARM64 IL2CPP Vulkan. Retains procedural runtime, 17 planet/moon maps, shaders, missions, labs, ASTRA, timed sessions, source preflight. Hosted CI license absent; previous local build failed LLVM memory; separate ephemeral runner failed before workflow steps.
Changes: immediately start free exploration (or configured duration), no cockpit/frame; operator sets next session duration; compact contextual HUD; optional planet inspector from navigation. The inspector uses schematic hemispheric shells, layer labels and selection; atmosphere mode currently explanatory text, not quantitative volumetric rendering. Existing labs, quizzes, navigation, score, satellites, comfort and reset retained. No WebXR source copied. Need device review of Thai text, spatial readability, hand controls, scene rendering and compilation.
Institution: ศูนย์วิทยาศาสตร์เพื่อการศึกษานครสวรรค์ กรมส่งเสริมการเรียนรู้ กระทรวงศึกษาธิการ. Branding approval and final seal use to be verified.

Second implementation pass: imported 10 destination recordings, institutional welcome, original Cosmic Drift audio, NASA panorama and visible-light Venus cloud map. Welcome cancels for planet narration, inspector voice is isolated, music volume and auto narration configurable, synthesized music retained as fallback. Atmosphere view shows a colored illustrative shell where appropriate. Moon audio accessible through inspector; not a tenth scored mission. No tutorial clip reused because control schemes differ. No Unity compile or headset test yet.
