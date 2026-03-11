---
description: Build a dev client with Google ML Kit OCR enabled
---

# Receipt Brain — Development Build (ML Kit OCR)

Google ML Kit Text Recognition is a **native module** and cannot run inside Expo Go.
To enable real on-device OCR you must build a custom development client.

## 2 Options

### Option A – Run directly on physical Android via USB (fastest)
```sh
# 1. Install Android SDK / Android Studio if not already done
# 2. Connect your Android phone via USB with Developer Mode + USB Debugging enabled
# 3. Run:
npx expo run:android
```
This builds the APK natively and installs it on your phone. ML Kit will be active.

### Option B – EAS Cloud Build (produces installable .apk / .ipa)
```sh
# Install EAS CLI
npm install -g eas-cli

# Login
eas login

# Set up project (first time)
eas build:configure

# Build Android
eas build --platform android --profile development

# Build iOS
eas build --platform ios --profile development
```

## How to tell it's working
- On the Scanner screen you'll see a **green badge**: `🟢 Google ML Kit OCR — Real On-Device`
- In the detail screen the Engine field shows **Google ML Kit OCR** in green
- The loading screen shows real processing steps as ML Kit reads image text

## Expo Go fallback
When running in Expo Go (no dev build), the app shows a **yellow simulation badge**
and uses pre-written realistic receipt texts to demonstrate the full UX flow.
This lets you develop and demo without a native build.

## ML Kit features active
- Latin script recognition (English receipts)
- Block/line/element spatial detection
- Handles tilted, blurry, thermal printer fonts
- 100% offline — no API key, no cloud cost
