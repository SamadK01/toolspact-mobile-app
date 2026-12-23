# Keep ToolsPact native React Native bridge modules & @ReactMethod signatures
-keep class com.toolspact.** { *; }

# Keep Jetpack Media3 Transformer & Effect classes used reflectively
-keep class androidx.media3.** { *; }
-dontwarn androidx.media3.**
