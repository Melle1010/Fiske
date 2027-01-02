# Tillfällig felsökning: vem håller skärmen tänd i Android 14? gammal = appen 1.0, utan = bara utan märkningen, ny = 1.1
(cd prototyp && python3 -m http.server 8080 > /dev/null 2>&1 &)
adb shell settings put secure immersive_mode_confirmations confirmed
for v in gammal utan ny; do
  adb uninstall com.molfie.fiske > /dev/null 2>&1; adb install -r /tmp/$v.apk > /dev/null; adb logcat -c; adb shell am start -n com.molfie.fiske/.MainActivity > /dev/null
  for i in 1 2 3 4 5 6 7 8 9 10; do sleep 5; echo "$v $((i*5))s $(adb shell dumpsys window windows | grep -A12 'com.molfie.fiske/com' | grep -o 'fl=KEEP_SCREEN_ON\|preferredDisplayMode=[0-9]*\|pfl=' | head -2 | tr '\n' ' ') hold=$(adb shell dumpsys window | grep -i 'mHoldScreen\|HoldScreen' | head -1 | cut -c1-120)"; done
  adb logcat -d -s FISKE:V | tail -8; adb shell dumpsys activity com.molfie.fiske | grep -A14 'View Hierarchy'; adb shell dumpsys activity com.molfie.fiske | grep -i 'keepscreen' | head -5
done
