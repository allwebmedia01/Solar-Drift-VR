set -euo pipefail
SDK="$ANDROID_HOME/platforms/android-35/android.jar"
export PATH="$ANDROID_HOME/build-tools/35.0.0:$PATH"
work=$(mktemp -d)
trap 'rm -rf "$work"' EXIT
mkdir "$work/classes"
cp -r WebLive "$work/assets"
sed -i "s|async function support(){|async function support(){\$('vr').disabled=false;\$('vr').textContent='VR · Online';\$('vr').onclick=()=>location.href='solardrift://vr';return;|" "$work/assets/earth-defense-campaign.js"
grep -q 'solardrift://vr' "$work/assets/earth-defense-campaign.js"
javac --release 8 -classpath "$SDK" -d "$work/classes" android/Flight.java
d8 --lib "$SDK" --min-api 26 --output "$work" "$work"/classes/com/allwebmedia/solardrift/earth/*.class
aapt package -f -M android/AndroidManifest.xml -I "$SDK" -A "$work/assets" -F "$work/app.apk"
(cd "$work" && zip -q app.apk classes.dex)
zipalign -f 4 "$work/app.apk" "$work/aligned.apk"
keytool -genkeypair -keystore "$work/debug.jks" -storepass android -keypass android -alias debug -keyalg RSA -keysize 2048 -validity 3650 -dname "CN=Solar Drift Test"
apksigner sign --ks "$work/debug.jks" --ks-pass pass:android --out SolarDrift.apk "$work/aligned.apk"
apksigner verify --verbose SolarDrift.apk
unzip -tq SolarDrift.apk
unzip -p SolarDrift.apk assets/flight-menu.js | cmp - WebLive/flight-menu.js
sha256sum SolarDrift.apk | tee SolarDrift.apk.sha256
