# ProGuard / R8 rules for React Native + Expo

-keepattributes *Annotation*,Signature,InnerClasses,EnclosingMethod

# Expo modules & reflection-loaded native packages
-keep class expo.modules.** { *; }
-keep interface expo.modules.** { *; }
-keep class com.facebook.react.** { *; }
-keep class com.facebook.hermes.** { *; }
-keep class com.facebook.jni.** { *; }

# Native libraries
-keep class com.suichanwa.notesapp.** { *; }
-keep class com.reactnativekeyboardcontroller.** { *; }
-keep class com.swmansion.** { *; }
-keep class com.horcrux.svg.** { *; }
-keep class com.reactnativecommunity.asyncstorage.** { *; }
-keep class com.th3rdwave.safeareacontext.** { *; }

-dontwarn expo.modules.**
-dontwarn com.facebook.react.**
-dontwarn com.facebook.infer.**
-dontwarn javax.annotation.**
-dontwarn org.bouncycastle.**
-dontwarn com.google.android.gms.**
