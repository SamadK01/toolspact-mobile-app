# ToolsPact

ToolsPact is a privacy-focused React Native utility app for Android and iOS. It provides a single place for common developer, document, PDF, spreadsheet, image, video, and SVG workflows.

## Included tool suites

- Developer: JSON formatting, Base64, hashes, Markdown/HTML, favicon generation
- Documents and PDFs: PDF hub, compression, scanning, organization, Word/PDF helpers, ATS reports
- Media: image compression, cropping, conversion, background removal, GIF tools, palette extraction
- Data: CSV/XLSX conversion
- Video and vector: video helper tools and SVG editing

Files exported on Android 10+ are saved through Android MediaStore:

- Documents: `Downloads/ToolsPact`
- Images: `Pictures/ToolsPact` (visible in Gallery)
- Videos: `Movies/ToolsPact` (visible in Gallery)

The AI Background Remover uses the production ToolPact web workflow inside the app. It needs internet for the first model load; the web workflow then processes selected images locally and caches its model in the device WebView.

## Requirements

- Node.js 22 or newer
- Android Studio / Android SDK for Android builds
- Xcode and CocoaPods for iOS builds

## Run locally

```sh
npm install
npm start
```

In another terminal:

```sh
npm run android
# or
npm run ios
```

For iOS, install pods first:

```sh
bundle install
bundle exec pod install --project-directory=ios
```

## Quality checks

```sh
npm test -- --runInBand --watchman=false
npm run lint
npx tsc --noEmit
cd android && ./gradlew :app:assembleDebug
```

## Project structure

- `src/screens/` — tab views and tool screens
- `src/components/common/` — shared controls, cards, icons, and headers
- `src/data/toolsRegistry.ts` — tool metadata and navigation names
- `src/utils/` — file selection, saving, and crypto helpers
- `android/` and `ios/` — native platform projects

See [PROJECT_OVERVIEW.md](PROJECT_OVERVIEW.md) for a concise technical overview and known scope.
