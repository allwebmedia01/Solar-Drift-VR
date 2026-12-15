# GitHub Actions: Quest APK
The Build Meta Quest APK workflow runs on pushes to main affecting Unity sources/config and can also be started manually from Actions. It uses a GitHub-hosted Ubuntu runner, GameCI, Unity 6000.3.28f1, and SolarDrift.QuestBatch.Build (Android ARM64/IL2CPP/Vulkan/OpenXR). No local PC is required for the hosted build.
Before running, configure repository Actions secrets using the legitimate Unity license for your organization/account:
- Personal: UNITY_LICENSE (contents of activated .ulf), UNITY_EMAIL, UNITY_PASSWORD.
- Professional: UNITY_SERIAL, UNITY_EMAIL, UNITY_PASSWORD.
Follow https://game.ci/docs/github/activation/ . Never commit license material or passwords to source.
The workflow checks for required secret names without revealing their values. A valid license and available editor image are still required. Download Solar-Drift-VR-Quest-APK from the successful run's Artifacts. This is a debug-signed test APK (not a store release); signing may differ from local builds. APK ZIP integrity and arm64 IL2CPP library are checked, not headset functionality. Use adb install -r SolarDrift.apk on an authorized Quest device; a signature mismatch requires using the same signing key or uninstalling the prior version (which clears its data).
