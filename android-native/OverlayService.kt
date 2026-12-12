package com.max.assistente

import android.annotation.SuppressLint
import android.app.*
import android.content.Intent
import android.content.pm.ServiceInfo
import android.graphics.PixelFormat
import android.os.Build
import android.os.IBinder
import android.view.*
import android.widget.ImageView
import androidx.core.app.NotificationCompat
import kotlin.math.abs

/** Max sobre outros apps: rostinho espiando na borda direita ("lado") ou ilha no topo ("ilha").
 *  Arraste para mover; toque abre o cartão de conversa (MiniChatActivity). */
class OverlayService : Service() {
    private var view: ImageView? = null
    private lateinit var wm: WindowManager
    override fun onBind(i: Intent?): IBinder? = null

    @SuppressLint("ClickableViewAccessibility")
    override fun onStartCommand(intent: Intent?, flags: Int, startId: Int): Int {
        startAsForeground()
        view?.let { wm.removeView(it); view = null }
        wm = getSystemService(WINDOW_SERVICE) as WindowManager
        val prefs = getSharedPreferences("max", MODE_PRIVATE)
        val d = resources.displayMetrics.density
        val sz = intent?.getIntExtra("size", prefs.getInt("size", 56)) ?: 56
        val mode = intent?.getStringExtra("mode") ?: prefs.getString("mode", "lado") ?: "lado"
        prefs.edit().putInt("size", sz).putString("mode", mode).apply()
        val island = mode == "ilha"
        val w = if (island) sz * 1.7f else sz * 0.6f
        val h = if (island) sz * 0.53f else sz * 0.75f
        val lp = WindowManager.LayoutParams((w * d).toInt(), (h * d).toInt(),
            if (Build.VERSION.SDK_INT >= 26) WindowManager.LayoutParams.TYPE_APPLICATION_OVERLAY else @Suppress("DEPRECATION") WindowManager.LayoutParams.TYPE_PHONE,
            WindowManager.LayoutParams.FLAG_NOT_FOCUSABLE or WindowManager.LayoutParams.FLAG_LAYOUT_NO_LIMITS or WindowManager.LayoutParams.FLAG_LAYOUT_IN_SCREEN,
            PixelFormat.TRANSLUCENT).apply {
            if (island) { gravity = Gravity.TOP or Gravity.CENTER_HORIZONTAL; x = prefs.getInt("ix", 0); y = (6 * d).toInt() }
            else { gravity = Gravity.END or Gravity.TOP; x = 0; y = prefs.getInt("y", 600) }
        }
        view = ImageView(this).apply {
            setImageResource(if (island) R.drawable.max_island else R.drawable.max_bubble)
            scaleType = ImageView.ScaleType.FIT_XY
            alpha = intent?.getFloatExtra("alpha", 1f) ?: 1f
            contentDescription = "Max"
        }
        var sx = 0f; var sy = 0f; var ox = 0; var oy = 0; var moved = false
        view!!.setOnTouchListener { v, e ->
            when (e.action) {
                MotionEvent.ACTION_DOWN -> { sx = e.rawX; sy = e.rawY; ox = lp.x; oy = lp.y; moved = false; v.animate().scaleX(.9f).scaleY(.9f).setDuration(80).start() }
                MotionEvent.ACTION_MOVE -> {
                    val dx = (e.rawX - sx).toInt(); val dy = (e.rawY - sy).toInt()
                    if (abs(dx) > 10 || abs(dy) > 10) moved = true
                    if (moved) { if (island) lp.x = ox + dx else lp.y = oy + dy; wm.updateViewLayout(v, lp) }
                }
                MotionEvent.ACTION_UP, MotionEvent.ACTION_CANCEL -> {
                    v.animate().scaleX(1f).scaleY(1f).setDuration(120).start()
                    if (moved) prefs.edit().putInt("y", lp.y).putInt("ix", lp.x).apply()
                    else if (e.action == MotionEvent.ACTION_UP) startActivity(Intent(this, MiniChatActivity::class.java)
                        .putExtra("mode", mode).putExtra("y", lp.y)
                        .addFlags(Intent.FLAG_ACTIVITY_NEW_TASK or Intent.FLAG_ACTIVITY_SINGLE_TOP))
                }
            }
            true
        }
        wm.addView(view, lp)
        return START_STICKY
    }

    private fun startAsForeground() {
        val ch = "max_overlay"
        if (Build.VERSION.SDK_INT >= 26) (getSystemService(NOTIFICATION_SERVICE) as NotificationManager)
            .createNotificationChannel(NotificationChannel(ch, "Mascote Max", NotificationManager.IMPORTANCE_MIN))
        val n = NotificationCompat.Builder(this, ch).setSmallIcon(R.mipmap.ic_launcher).setContentTitle("Max está ativo")
            .setContentText("Toque no Max para conversar").setOngoing(true).build()
        if (Build.VERSION.SDK_INT >= 34) startForeground(1, n, ServiceInfo.FOREGROUND_SERVICE_TYPE_SPECIAL_USE) else startForeground(1, n)
    }

    override fun onDestroy() { view?.let { wm.removeView(it) }; view = null; super.onDestroy() }
}
