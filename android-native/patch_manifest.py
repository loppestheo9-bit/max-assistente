"""Adiciona permissões, <queries>, OverlayService e MiniChatActivity ao AndroidManifest do Capacitor (pode rodar de novo)."""
import sys
p = sys.argv[1]; s = open(p, encoding='utf-8').read()
def add(marker, where, text):
    global s
    if marker not in s: s = s.replace(where, text + where, 1)
for perm in ['SYSTEM_ALERT_WINDOW', 'FOREGROUND_SERVICE', 'FOREGROUND_SERVICE_SPECIAL_USE', 'POST_NOTIFICATIONS', 'CAMERA', 'RECORD_AUDIO', 'INTERNET']:
    add(f'android.permission.{perm}"', '<application', f'<uses-permission android:name="android.permission.{perm}" />\n    ')
add('<queries>', '<application', '''<queries>
        <intent><action android:name="android.intent.action.MAIN" /><category android:name="android.intent.category.LAUNCHER" /></intent>
        <intent><action android:name="android.speech.action.RECOGNIZE_SPEECH" /></intent>
        <intent><action android:name="android.speech.RecognitionService" /></intent>
        <intent><action android:name="android.intent.action.TTS_SERVICE" /></intent>
        <intent><action android:name="android.intent.action.VIEW" /><data android:scheme="https" /></intent>
        <intent><action android:name="android.intent.action.DIAL" /></intent>
    </queries>
    ''')
add('.OverlayService', '</application>', '''    <service android:name=".OverlayService" android:exported="false" android:foregroundServiceType="specialUse">
            <property android:name="android.app.PROPERTY_SPECIAL_USE_FGS_SUBTYPE" android:value="Mascote assistente flutuante" />
        </service>
    ''')
add('.MiniChatActivity', '</application>', '''    <activity android:name=".MiniChatActivity" android:theme="@style/MaxMini" android:exported="false"
            android:launchMode="singleInstance" android:taskAffinity="com.max.assistente.mini" android:excludeFromRecents="true"
            android:configChanges="orientation|keyboardHidden|keyboard|screenSize|locale|smallestScreenSize|screenLayout|uiMode"
            android:windowSoftInputMode="adjustResize" />
    ''')
if 'launchMode="singleTask"' not in s:
    s = s.replace('android:name=".MainActivity"', 'android:name=".MainActivity"\n            android:launchMode="singleTask"', 1)
open(p, 'w', encoding='utf-8').write(s); print('Manifest ajustado.')
