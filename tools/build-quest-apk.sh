#!/usr/bin/env bash
# Builds the offline WebXR APK (WebLive packaged with a loopback server) for Meta Quest.
# Usage: bash tools/build-quest-apk.sh 45        -> Builds/13_SolarDriftVR_V45_Offline_WebXR.apk
# Works in an ASCII-only temp dir (Android tools break on Thai paths). Needs: Android SDK (build-tools, platforms/android-34), a JDK (Unity's OpenJDK is fine), node.
set -euo pipefail
VER="${1:?version number, e.g. 45}"
PROJ="$(cd "$(dirname "$0")/.." && pwd)"
SDK="${ANDROID_SDK_ROOT:-$HOME/AppData/Local/Android/Sdk}"
BT="$(ls -d "$SDK"/build-tools/* | sort -V | tail -1)"
AJAR="$SDK/platforms/android-34/android.jar"
JDK="${JAVA_HOME:-$(ls -d /c/Program\ Files/Unity/Hub/Editor/*/Editor/Data/PlaybackEngines/AndroidPlayer/OpenJDK 2>/dev/null | tail -1)}"
[ -x "$JDK/bin/javac.exe" ] || { echo "No JDK found: set JAVA_HOME"; exit 1; }
export JAVA_HOME="$(cygpath -w "$JDK")"
W="/c/sdvr-apk-build"; mkdir -p "$W"; TS=$(date +%H%M%S); STAGE="$W/stage-$VER-$TS"; OUT="$W/out-$VER-$TS"

mkdir -p "$OUT/classes" "$OUT/res-compiled" "$STAGE/src"
echo "[1/6] staging WebLive"; (cd "$PROJ" && node tools/stage-quest-web.cjs "$(cygpath -w "$STAGE/assets/web")")
echo "[2/6] compiling Java"; cp "$PROJ"/quest-offline/*.java "$STAGE/src/"; sed -i "s/v=40-clean/v=$VER-clean/" "$STAGE/src/MainActivity.java"
"$JDK/bin/javac.exe" --release 8 -cp "$AJAR" -d "$OUT/classes" "$STAGE"/src/*.java
echo "[3/6] dex"; cmd //c "$(cygpath -w "$BT/d8.bat")" --lib "$(cygpath -w "$AJAR")" --min-api 29 --output "$(cygpath -w "$OUT")" $(cd "$OUT/classes" && find . -name '*.class' | sed "s|^\./|$(cygpath -m "$OUT/classes")/|")
echo "[4/6] resources + manifest"; cp -r "$PROJ/quest-offline/res" "$STAGE/res"
sed "s/android:versionCode=\"[0-9]*\"/android:versionCode=\"$VER\"/; s/android:versionName=\"[^\"]*\"/android:versionName=\"$VER.0-offline\"/" "$PROJ/quest-offline/AndroidManifest.xml" > "$STAGE/AndroidManifest.xml"
"$BT/aapt2.exe" compile --dir "$(cygpath -w "$STAGE/res")" -o "$(cygpath -w "$OUT/res.zip")"
"$BT/aapt2.exe" link -o "$(cygpath -w "$OUT/base.apk")" -I "$(cygpath -w "$AJAR")" --manifest "$(cygpath -w "$STAGE/AndroidManifest.xml")" "$(cygpath -w "$OUT/res.zip")"
# jar writes forward-slash entry names and (-0) stores assets uncompressed, which AssetManager.openFd needs
"$JDK/bin/jar.exe" --update --no-compress --file "$(cygpath -w "$OUT/base.apk")" -C "$(cygpath -w "$OUT")" classes.dex -C "$(cygpath -w "$STAGE")" assets
echo "[5/6] align + sign"; "$BT/zipalign.exe" -f -p 4 "$(cygpath -w "$OUT/base.apk")" "$(cygpath -w "$OUT/aligned.apk")"
# Same signing key as V40-V44 (out/offline-test.jks, alias test, test key) so new builds install over old ones. Falls back to a fresh key.
if [ -f "$PROJ/out/offline-test.jks" ]; then KS="$W/offline-test.jks"; cp -f "$PROJ/out/offline-test.jks" "$KS"; ALIAS=test; PASS=android
else KS="$W/solar-drift.keystore"; ALIAS=solardrift; PASS=solardrift; [ -f "$KS" ] || "$JDK/bin/keytool.exe" -genkeypair -keystore "$(cygpath -w "$KS")" -alias $ALIAS -keyalg RSA -keysize 2048 -validity 10000 -storepass $PASS -keypass $PASS -dname "CN=Solar Drift VR" >/dev/null 2>&1; fi
cmd //c "$(cygpath -w "$BT/apksigner.bat")" sign --ks "$(cygpath -w "$KS")" --ks-key-alias $ALIAS --ks-pass pass:$PASS --key-pass pass:$PASS --out "$(cygpath -w "$OUT/final.apk")" "$(cygpath -w "$OUT/aligned.apk")"
cmd //c "$(cygpath -w "$BT/apksigner.bat")" verify "$(cygpath -w "$OUT/final.apk")" && echo "signature OK"
echo "[6/6] copy"; DEST="$PROJ/Builds/13_SolarDriftVR_V${VER}_Offline_WebXR.apk"; cp "$OUT/final.apk" "$DEST"; ls -l "$DEST"
