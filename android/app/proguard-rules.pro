# Keep ToolsPact native React Native bridge modules & @ReactMethod signatures
-keep class com.toolspact.** { *; }

# Keep Jetpack Media3 Transformer & Effect classes used reflectively
-keep class androidx.media3.** { *; }
-dontwarn androidx.media3.**

# Keep Google Mobile Ads (AdMob) SDK & UMP consent classes
-keep class com.google.android.gms.ads.** { *; }
-keep class com.google.android.ump.** { *; }
-dontwarn com.google.android.gms.ads.**
