#!/bin/bash
# Copia o código nativo Kotlin para o projeto Android gerado pelo Capacitor.
set -e
DST=android/app/src/main/java/com/max/assistente
mkdir -p "$DST" android/app/src/main/res/drawable android/app/src/main/res/values
rm -f "$DST/MainActivity.java"
cp android-native/*.kt "$DST/"
cp android-native/max_bubble.xml android-native/max_island.xml android-native/max_mini_bg.xml android/app/src/main/res/drawable/
cp android-native/max_styles.xml android/app/src/main/res/values/
python3 android-native/patch_manifest.py android/app/src/main/AndroidManifest.xml

# Ativa Kotlin no projeto gerado (o template do Capacitor é Java)
grep -q kotlin-gradle-plugin android/build.gradle || sed -i "s#classpath 'com.android.tools.build:gradle:\([^']*\)'#&\n        classpath 'org.jetbrains.kotlin:kotlin-gradle-plugin:2.0.21'#" android/build.gradle
grep -q kotlin-android android/app/build.gradle || sed -i "s#apply plugin: 'com.android.application'#&\napply plugin: 'kotlin-android'#" android/app/build.gradle
echo "OK. Agora: npx cap sync android && npx cap open android"
