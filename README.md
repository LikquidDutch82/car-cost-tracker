# Car Cost Tracker (Android)

A simple Android app to track what your car costs: fuel, maintenance, parts, and other expenses — plus maintenance reminders based on your odometer.

## How it works
- Built with Capacitor (web app wrapped for Android) — see `../CarCostTracker/app.html` for the source.
- Ads: AdMob banner shown at the bottom inside the native app only.

## Building
Push to `main` and GitHub Actions builds a debug APK automatically
(Actions tab → latest run → Artifacts → `CarCostTracker-debug-apk`).

## TODO before publishing
- [ ] Replace AdMob App ID in `android/app/src/main/AndroidManifest.xml` (currently Google's sample ID)
- [ ] Replace AdMob banner unit ID in `www/index.html` (currently Google's sample unit)
- [ ] Create a real app icon (currently the default Capacitor icon)
- [ ] Set up signing key for the Play Store release build
- [ ] Google Play Console: $25 one-time, then upload release AAB