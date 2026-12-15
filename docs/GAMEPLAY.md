# Solar Drift VR — education design
Explore freely; approach a body, slow down and look at it for three seconds to scan. A stationary world-space quiz asks about the observed body; look at an answer for two seconds. Correct answers earn 100 XP and one discovery. Look away for three seconds to dismiss. Nine discoveries earn the Solar System Explorer title. No time pressure and no forced camera rotation. Thruster exhaust and audio are fictional suit feedback, not sound in vacuum.
Science reference: https://science.nasa.gov/solar-system/planets/ and https://nssdc.gsfc.nasa.gov/planetary/factsheet/
Next: narrated mission onboarding, actual VO clips, physically motivated eclipse demo, lunar exploration, hand models and an accessibility/comfort pass. Test Thai combining marks and gaze dwell on device.

Bonus observations: four natural satellites with approximate orbital periods and synchronous rotation. Display radius, orbit distance and initial phase are compressed/illustrative. Satellite observations are additional learning, not required for the nine main discoveries.
References: https://science.nasa.gov/moon/ and https://science.nasa.gov/jupiter/moons/ and https://science.nasa.gov/saturn/moons/titan/.

## Interactive Astronomy Lab (V0.4)
Scan a body to open a world-anchored experiment. Select each of two observations by looking at its control for 1.3 seconds. After observing both, gaze at the quiz control. The nine demos are qualitative, illustrative visualizations, not quantitative physical simulations. The greenhouse comparison is hypothetical, the Mars channel is illustrative, the eclipse uses schematic alignment, and wind particle speeds represent a relative comparison. Flight and orbital time pause during experiments. The nine existing questions and 900 XP completion remain.

## V0.5
The opening and debrief are stationary, world-anchored panels; look at the desired action for 1.5 seconds. Restart clears mission XP and returns to the starting location. The belt, comet and solar loop are artistic scientific illustrations, not physical simulations. Glove meshes are fixed-pose approximations; no per-finger articulation yet.

## V0.6
Navigation is a schematic top-down map of current display positions. The discovery log is session-only; it resets on replay. No automatic steering, no forced head rotation. Boost is player-directed, with limited acceleration and a reduced speed cap near planets. The navigation panel pauses flight, orbital time and new lesson triggers. Soundscape is synthesized, not real sound in vacuum.

## V0.7 advanced astronomy
Gravity experiment uses h = 2 m and t = sqrt(2h/g), surface g values 9.81, 1.62 and 3.71 m/s². Orbital demo uses 365.256 and 60182 Earth days, with 0/30/365 days per second in a circular illustrative model; no main-scene time warp. Eclipse and black hole visuals are schematic, not physical ray tracing. Additional topics planned: stellar evolution, telescope, galactic scale. Sources for further reading: https://science.nasa.gov/solar-system/ ; https://science.nasa.gov/universe/black-holes/ ; https://science.nasa.gov/eclipses/ .

## V0.8 cosmic astronomy
Two illustrative stellar life paths; massive stars may have different outcomes depending on mass and evolution. Transit graph uses a schematic 2.6% dip, approximating area ratio for uniform stellar brightness; no limb darkening. Galaxy star field is procedural, not measured star coordinates. Light travel times use representative distances and c ≈ 299,792 km/s; animated pulses share an illustrative display time, not physical travel times. Sources: https://science.nasa.gov/mission/webb/star-lifecycle/ ; https://science.nasa.gov/exoplanets/whats-a-transit/ ; https://science.nasa.gov/universe/stories/quick-reads/how-big-is-our-galaxy-the-milky-way/ .

## V0.9 exhibition
F9 resets the session and clears all discoveries. If the XR runtime reports userPresence false for 30 active seconds, reset when worn again; unsupported sensors do not trigger reset. Device sleep can suspend timers. Finger segments follow XR Hands tracked joints, not a photorealistic skinned mesh. The solar animation is illustrative. Check panel contrast, gaze hit angles, Thai glyph shaping, recentering, tracking loss, voice overlap and stable frame rate in Unity/Quest before public use.

Narration captions are timed text chunks, not precise word-aligned captions; hidden while panels are active. Missing recordings still require audio production.

## V2 foundation
Offline ASTRA guidance; free or 5/10/15 minute sessions; simulated oxygen is a timer; energy recovers at rest. Aggregate local statistics (no names). Science Center covers gravity, planet types, orbit speed, habitable zone, terraforming concepts, lunar phases, tides, magnetism, aurora, solar wind, spectra, Doppler, galaxy mergers, expansion, and scale. The diagrams are illustrative; only formula values are quantitative. No actual terraforming, numerical orbit solver or real stellar measurements. Sources: https://science.nasa.gov/learn/basics-of-space-flight/chapter3-3/ ; https://science.nasa.gov/exoplanets/habitable-zone/ ; https://www.jpl.nasa.gov/edu/resources/lesson-plan/exploring-the-doppler-effect-with-nasa/ .
