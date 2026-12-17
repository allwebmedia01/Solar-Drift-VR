# Earth Defense Deluxe assets

| Role | Source | Local file | License |
|---|---|---|---|
| Interceptor | https://tevy.dev/models/scifi-fighter | assets/campaign/interceptor.glb (v1 LOD1, 10,026 triangles) | CC0 |
| Mothership | https://tevy.dev/models/scifi-dropship | assets/campaign/mothership.glb (v1 LOD1, 17,440 triangles) | CC0 |
| Scout / racer / drone / carrier / satellite | https://kenney.nl/assets/space-kit | campaign-models.json | CC0 |
| Power / shield crates | https://kenney.nl/assets/space-station-kit | campaign-models.json | CC0 |
| Meteor, original craft and turret | Kenney Space Kit | defense-models.json | CC0 |
| Earth, Moon and stars | Existing Solar Drift imagery and Observatory materials | assets/planets/ | See credits.html |

Kenney GLB conversions from https://github.com/Hidencod/tge-assets.
Detailed models are downloaded by tools/prepare-campaign-assets.py, checked against the publisher's pinned SHA256, and served locally; local development can use the included Kenney fallback if the preparation step has not run. No NASA logos or endorsement are used. The combat scenario and scale are fictional. The game uses arcade mechanics rather than a physical simulation.

## Controls
PC: WASD relative to the view; R/F vertical; drag to look; Shift boost; Space brake; click shoot; Q cycles unlocked weapons. Quest: left stick flies; right stick snap-turns and adjusts altitude; trigger aims/fires; grip brakes; A cycles weapons; X boosts. Pickups are magnetically attracted in range. No forced camera movement in XR.

## V25 cockpit
Three additional Kenney Space Station Kit CC0 GLB models (`computer-wide`, `structure-panel`, `computer-system`) are locally embedded in `cockpit-models.json`, converted through the same asset library. Cockpit frame, lighting, dashboard and thrust effects are original procedural geometry. Sentinel (balanced), Spectre (28% faster normal flight), Guardian (additional hit damage) are selectable without changing the campaign stages.

## V28 cinematic visuals
NASA Scientific Visualization Studio, Ernie Wright / Tom Bridgman, [Deep Star Maps #3895](https://science.nasa.gov/svs/deep-star-maps/) — celestial `starmap_4k.jpg`, 4096 × 2048. Downloaded during build, validated for JPEG dimensions and logged/verified by SHA256 on publication. No NASA branding or endorsement. The separate colored nebula layer is procedural artistic scenery, not a NASA observation. Sun and atmosphere effects are illustrative; distances and scale are fictional arcade values. Adaptive quality uses measured frame time to tune desktop pixel ratio, XR foveation, atmospheric intensity and speed streak density.

## V29 model sources
- NASA SVS #14959, [Moon 3D Models for Web, AR, and Animation](https://science.nasa.gov/svs/moon-3d-models-for-web-ar-and-animation/), LRO topographic GLB.
- NASA/Ames, [ISS (A)](https://science.nasa.gov/3d-resources/international-space-station-iss-a/). Decorative orbital landmark, not a combat target; fictional scale and orbit.
- tevy CC0: [Freighter v1 LOD1](https://tevy.dev/models/scifi-freighter), [Shuttle v1 LOD1](https://tevy.dev/models/scifi-shuttle), [Hangar v2 LOD1](https://tevy.dev/models/scifi-hangar), [Sentry v1 LOD2](https://tevy.dev/models/sentry-turret). Prepared locally, structurally validated as embedded GLB, SHA256 logged and verified on publication. NASA media guidelines apply; no NASA endorsement. Hangar visible on ship selection; station sentries are decorative.

## V30 Arcade Assault
- [Kenney Sci-Fi Sounds](https://opengameart.org/content/sci-fi-sounds) — CC0; 13 selected OGG samples for weapons, metal impacts, explosions, alerts and rewards. Original archive SHA256 verified.
- [8-bit Epic Space Shooter Music](https://opengameart.org/content/8-bit-epic-space-shooter-music), HydroGene — CC0; local combat BGM, checksum verified. Original ambient synth remains in menu and as fallback.
- NASA LRO Moon now uses the smaller 15k Grid Small GLB (7,233,908 bytes), not the 81.5 MB topographic model. The replacement retains LRO imagery and is more suitable for mobile VR.

## V32 cinematic audio
Replaces HydroGene combat track with three CC0 tracks by Vitalezzz: [Outworld](https://opengameart.org/content/outworld) (menu), [Joining Forces](https://opengameart.org/content/joining-forces) (combat), [Eclipse Legion](https://opengameart.org/content/eclipse-legion) (boss). All three original MP3 hashes are verified. Existing Kenney samples receive new pitch, filtering, stereo reverb and synthesized low-end layers. No commercial-game soundtrack is copied.
