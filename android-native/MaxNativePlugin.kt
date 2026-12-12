package com.max.assistente

import android.Manifest
import android.app.Activity
import android.content.*
import android.hardware.camera2.CameraCharacteristics
import android.hardware.camera2.CameraManager
import android.media.AudioManager
import android.net.Uri
import android.os.BatteryManager
import android.os.Bundle
import android.provider.MediaStore
import android.provider.Settings
import android.speech.RecognitionListener
import android.speech.RecognizerIntent
import android.speech.SpeechRecognizer
import android.speech.tts.TextToSpeech
import androidx.activity.result.ActivityResult
import androidx.core.content.ContextCompat
import com.getcapacitor.*
import com.getcapacitor.annotation.ActivityCallback
import com.getcapacitor.annotation.CapacitorPlugin
import com.getcapacitor.annotation.Permission
import com.getcapacitor.annotation.PermissionCallback
import java.util.Locale

/** Plugin nativo do Max: apps, discador, voz, microfone, lanterna, bateria, volume, mascote e permissões Xiaomi. */
@CapacitorPlugin(name = "MaxNative", permissions = [Permission(alias = "microphone", strings = [Manifest.permission.RECORD_AUDIO])])
class MaxNativePlugin : Plugin() {
    companion object { var instance: MaxNativePlugin? = null }
    private var tts: TextToSpeech? = null
    private var sr: SpeechRecognizer? = null

    override fun load() {
        if (activity is MainActivity) instance = this
        tts = TextToSpeech(context) { if (it == TextToSpeech.SUCCESS) tts?.language = Locale("pt", "BR") }
    }
    fun emitOpenChat() = notifyListeners("openChat", JSObject())
    private fun start(i: Intent): Boolean = try { context.startActivity(i.addFlags(Intent.FLAG_ACTIVITY_NEW_TASK)); true } catch (e: Exception) { false }

    @PluginMethod fun info(call: PluginCall) = call.resolve(JSObject().put("mini", activity is MiniChatActivity)
        .put("manufacturer", android.os.Build.MANUFACTURER).put("sdk", android.os.Build.VERSION.SDK_INT))
    @PluginMethod fun closeMini(call: PluginCall) { call.resolve(); activity.runOnUiThread { activity.finish() } }

    @PluginMethod fun listApps(call: PluginCall) {
        val pm = context.packageManager
        val arr = JSArray()
        pm.queryIntentActivities(Intent(Intent.ACTION_MAIN).addCategory(Intent.CATEGORY_LAUNCHER), 0)
            .distinctBy { it.activityInfo.packageName }
            .forEach { arr.put(JSObject().put("label", it.loadLabel(pm).toString()).put("pkg", it.activityInfo.packageName)) }
        call.resolve(JSObject().put("apps", arr))
    }

    @PluginMethod fun openApp(call: PluginCall) {
        val pkg = call.getString("pkg") ?: return call.reject("pkg vazio")
        val intent: Intent? = when (pkg) {
            "android.settings.SETTINGS" -> Intent(Settings.ACTION_SETTINGS)
            "intent:camera" -> Intent(MediaStore.INTENT_ACTION_STILL_IMAGE_CAMERA)
            "intent:gallery" -> Intent(Intent.ACTION_VIEW).setType("image/*")
            "intent:calculator" -> Intent.makeMainSelectorActivity(Intent.ACTION_MAIN, Intent.CATEGORY_APP_CALCULATOR)
            "intent:dialer" -> Intent(Intent.ACTION_DIAL)
            else -> context.packageManager.getLaunchIntentForPackage(pkg)
        }
        if (intent == null || !start(intent)) {
            // Xiaomi: calculadora/galeria próprias
            val alt = mapOf("intent:calculator" to "com.miui.calculator", "intent:gallery" to "com.miui.gallery")[pkg]
            val ai = alt?.let { context.packageManager.getLaunchIntentForPackage(it) }
            if (ai != null && start(ai)) return call.resolve()
            return call.reject("not_installed")
        }
        call.resolve()
    }

    @PluginMethod fun openUrl(call: PluginCall) { start(Intent(Intent.ACTION_VIEW, Uri.parse(call.getString("url")))); call.resolve() }

    /** Abre o discador com o número preenchido. A chamada só acontece quando o usuário confirma. */
    @PluginMethod fun dial(call: PluginCall) { start(Intent(Intent.ACTION_DIAL, Uri.parse("tel:" + call.getString("number")))); call.resolve() }

    @PluginMethod fun battery(call: PluginCall) {
        val bm = context.getSystemService(Context.BATTERY_SERVICE) as BatteryManager
        call.resolve(JSObject().put("level", bm.getIntProperty(BatteryManager.BATTERY_PROPERTY_CAPACITY)).put("charging", bm.isCharging))
    }

    @PluginMethod fun torch(call: PluginCall) {
        try {
            val cm = context.getSystemService(Context.CAMERA_SERVICE) as CameraManager
            val id = cm.cameraIdList.firstOrNull { cm.getCameraCharacteristics(it).get(CameraCharacteristics.FLASH_INFO_AVAILABLE) == true }
                ?: return call.reject("Este aparelho não tem lanterna.")
            cm.setTorchMode(id, call.getBoolean("on", false)!!); call.resolve()
        } catch (e: Exception) { call.reject("Lanterna indisponível: ${e.message}") }
    }

    @PluginMethod fun volume(call: PluginCall) {
        val am = context.getSystemService(Context.AUDIO_SERVICE) as AudioManager
        am.adjustStreamVolume(AudioManager.STREAM_MUSIC, if (call.getString("dir") == "up") AudioManager.ADJUST_RAISE else AudioManager.ADJUST_LOWER, AudioManager.FLAG_SHOW_UI)
        call.resolve()
    }

    @PluginMethod fun speak(call: PluginCall) {
        val t = tts ?: return call.reject("Voz indisponível")
        t.setSpeechRate(call.getFloat("rate", 1f)!!)
        t.speak(call.getString("text"), TextToSpeech.QUEUE_FLUSH, Bundle().apply { putFloat(TextToSpeech.Engine.KEY_PARAM_VOLUME, call.getFloat("volume", 1f)!!) }, "max")
        call.resolve()
    }
    @PluginMethod fun stopSpeak(call: PluginCall) { tts?.stop(); call.resolve() }

    /* ---------- MICROFONE ---------- */
    @PluginMethod fun micPermission(call: PluginCall) {
        if (getPermissionState("microphone") == PermissionState.GRANTED) call.resolve(JSObject().put("granted", true))
        else requestPermissionForAlias("microphone", call, "micPermCb")
    }
    @PermissionCallback private fun micPermCb(call: PluginCall) = call.resolve(JSObject().put("granted", getPermissionState("microphone") == PermissionState.GRANTED))

    /** Pede a permissão do microfone (se faltar) e escuta. Só começa quando o usuário toca no microfone. */
    @PluginMethod fun listen(call: PluginCall) {
        if (getPermissionState("microphone") != PermissionState.GRANTED) requestPermissionForAlias("microphone", call, "listenPermCb")
        else doListen(call)
    }
    @PermissionCallback private fun listenPermCb(call: PluginCall) {
        if (getPermissionState("microphone") == PermissionState.GRANTED) doListen(call)
        else call.reject("Permissão do microfone negada. Libere em Configurações > Apps > Max > Permissões.")
    }
    private fun speechIntent() = Intent(RecognizerIntent.ACTION_RECOGNIZE_SPEECH)
        .putExtra(RecognizerIntent.EXTRA_LANGUAGE_MODEL, RecognizerIntent.LANGUAGE_MODEL_FREE_FORM)
        .putExtra(RecognizerIntent.EXTRA_LANGUAGE, "pt-BR").putExtra(RecognizerIntent.EXTRA_PROMPT, "Fale com o Max")

    private fun doListen(call: PluginCall) = activity.runOnUiThread {
        if (!SpeechRecognizer.isRecognitionAvailable(context)) return@runOnUiThread listenWithDialog(call)
        var finished = false
        sr?.destroy()
        sr = SpeechRecognizer.createSpeechRecognizer(context).apply {
            setRecognitionListener(object : RecognitionListener {
                override fun onResults(b: Bundle?) { if (finished) return; finished = true
                    val t = b?.getStringArrayList(SpeechRecognizer.RESULTS_RECOGNITION)?.firstOrNull()
                    if (t.isNullOrBlank()) call.reject("Não entendi. Tente de novo.") else call.resolve(JSObject().put("text", t)) }
                override fun onError(e: Int) { if (finished) return; finished = true
                    // Alguns Xiaomi não têm o serviço em segundo plano: usa a janela do Google
                    if (e == SpeechRecognizer.ERROR_CLIENT || e == SpeechRecognizer.ERROR_SERVER || e == 13 /*LANGUAGE_UNAVAILABLE*/ ) listenWithDialog(call)
                    else call.reject(when (e) { SpeechRecognizer.ERROR_NO_MATCH, SpeechRecognizer.ERROR_SPEECH_TIMEOUT -> "Não ouvi nada. Tente de novo."
                        SpeechRecognizer.ERROR_NETWORK, SpeechRecognizer.ERROR_NETWORK_TIMEOUT -> "Sem internet para reconhecer a voz."
                        SpeechRecognizer.ERROR_INSUFFICIENT_PERMISSIONS -> "Permissão do microfone negada."
                        else -> "Erro no microfone ($e)." }) }
                override fun onReadyForSpeech(p: Bundle?) {}
                override fun onBeginningOfSpeech() {}
                override fun onRmsChanged(v: Float) {}
                override fun onBufferReceived(b: ByteArray?) {}
                override fun onEndOfSpeech() {}
                override fun onPartialResults(b: Bundle?) {}
                override fun onEvent(t: Int, b: Bundle?) {}
            })
            startListening(speechIntent())
        }
    }
    private fun listenWithDialog(call: PluginCall) {
        try { startActivityForResult(call, speechIntent(), "onSpeech") }
        catch (e: ActivityNotFoundException) { call.reject("Instale/atualize o app Google para usar a voz (Play Store > Google).") }
    }
    @ActivityCallback private fun onSpeech(call: PluginCall, r: ActivityResult) {
        val txt = r.data?.getStringArrayListExtra(RecognizerIntent.EXTRA_RESULTS)?.firstOrNull()
        if (r.resultCode == Activity.RESULT_OK && txt != null) call.resolve(JSObject().put("text", txt)) else call.reject("Não entendi. Tente de novo.")
    }

    /* ---------- MASCOTE FLUTUANTE ---------- */
    @PluginMethod fun overlayPermission(call: PluginCall) = call.resolve(JSObject().put("granted", Settings.canDrawOverlays(context)))
    @PluginMethod fun requestOverlay(call: PluginCall) =
        startActivityForResult(call, Intent(Settings.ACTION_MANAGE_OVERLAY_PERMISSION, Uri.parse("package:" + context.packageName)), "onOverlay")
    @ActivityCallback private fun onOverlay(call: PluginCall, r: ActivityResult) = call.resolve(JSObject().put("granted", Settings.canDrawOverlays(context)))

    @PluginMethod fun startOverlay(call: PluginCall) {
        if (!Settings.canDrawOverlays(context)) return call.reject("Conceda a permissão \"Sobrepor a outros apps\" primeiro.")
        val i = Intent(context, OverlayService::class.java).putExtra("size", call.getInt("size", 56)).putExtra("alpha", call.getFloat("alpha", 1f)).putExtra("mode", call.getString("mode", "lado"))
        ContextCompat.startForegroundService(context, i)
        context.getSharedPreferences("max", Context.MODE_PRIVATE).edit().putBoolean("overlay", true).apply()
        call.resolve()
    }
    @PluginMethod fun stopOverlay(call: PluginCall) {
        context.stopService(Intent(context, OverlayService::class.java))
        context.getSharedPreferences("max", Context.MODE_PRIVATE).edit().putBoolean("overlay", false).apply()
        call.resolve()
    }

    /* ---------- PERMISSÕES ---------- */
    @PluginMethod fun openAppSettings(call: PluginCall) { start(Intent(Settings.ACTION_APPLICATION_DETAILS_SETTINGS, Uri.parse("package:" + context.packageName))); call.resolve() }
    /** Xiaomi/Redmi/POCO (MIUI/HyperOS): tela "Outras permissões" (pop-up em segundo plano, tela de bloqueio). */
    @PluginMethod fun xiaomiPermissions(call: PluginCall) {
        val ok = start(Intent("miui.intent.action.APP_PERM_EDITOR").setClassName("com.miui.securitycenter", "com.miui.permcenter.permissions.PermissionsEditorActivity").putExtra("extra_pkgname", context.packageName))
            || start(Intent("miui.intent.action.APP_PERM_EDITOR").setClassName("com.miui.securitycenter", "com.miui.permcenter.permissions.AppPermissionsEditorActivity").putExtra("extra_pkgname", context.packageName))
        if (!ok) start(Intent(Settings.ACTION_APPLICATION_DETAILS_SETTINGS, Uri.parse("package:" + context.packageName)))
        call.resolve()
    }
    @PluginMethod fun xiaomiAutostart(call: PluginCall) {
        if (!start(Intent().setComponent(ComponentName("com.miui.securitycenter", "com.miui.permcenter.autostart.AutoStartManagementActivity"))))
            start(Intent(Settings.ACTION_APPLICATION_DETAILS_SETTINGS, Uri.parse("package:" + context.packageName)))
        call.resolve()
    }
    @PluginMethod fun batterySettings(call: PluginCall) {
        if (!start(Intent("miui.intent.action.POWER_HIDE_MODE_APP_LIST").putExtra("package_name", context.packageName).putExtra("package_label", "Max")))
            start(Intent(Settings.ACTION_IGNORE_BATTERY_OPTIMIZATION_SETTINGS))
        call.resolve()
    }
}
