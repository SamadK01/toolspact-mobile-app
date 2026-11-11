# ToolsPact: short project overview

ToolsPact is a React Native 0.87 / TypeScript mobile application that organizes offline utility workflows into one app. Navigation uses four bottom tabs (Home, Categories, Favorites, and Settings) plus a stack of individual tools.

The app stores theme, favorites, and recently used tools locally with AsyncStorage. File selection is handled through native pickers. Android exports use a small native Kotlin MediaStore module, so user-visible output goes to Downloads or Gallery rather than only opening a share sheet. The AI Background Remover embeds the corresponding ToolPact web workflow so it uses the same client-side model and output as the website; an internet connection is required for its initial load.

The UI uses a shared dark/light theme, responsive safe-area handling, reusable headers, search, category chips, cards, and SVG icons. Tool discovery is driven by `src/data/toolsRegistry.ts`; every listed tool maps to a screen registered in `src/navigation/RootNavigator.tsx`.

## Current scope

Many screens provide client-side workflows and UI validation. Features that depend on true media transcoding, optical character recognition, or DOCX/PDF fidelity require dedicated native or service-backed processing before they can be considered production-grade converters. The Background Remover uses the deployed ToolPact web pipeline rather than duplicating a second AI implementation in the mobile codebase.
