# Tillfällig felsökning: vem håller skärmen tänd i Android 14? gammal = appen 1.0, ny = 1.1
adb shell cmd overlay enable com.android.internal.display.cutout.emulation.hole || true
for v in gammal ny; do
  echo "#### $v"; adb uninstall com.molfie.fiske > /dev/null 2>&1; adb install -r /tmp/$v.apk > /dev/null; adb logcat -c
  (for i in $(seq 1 40); do sleep 2; adb logcat -d -s FISKE:V >> /tmp/$v.txt 2>/dev/null; done) &
  timeout 150 node android/prov/prova.mjs /tmp/b$v 2>&1 | grep -v "^ \|Window" | head -14
  sort -u /tmp/$v.txt | grep FISKE | head -30
done
