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

/** Mascote flutuante sobre outros apps, preso à borda direita. Arraste vertical; toque abre o chat. */
class OverlayService : Service() {
    private var view: ImageView? = null
    private lateinit var wm: WindowManager
    override fun onBind(i: Intent?): IBinder? = null

    @SuppressLint("ClickableViewAccessibility")
    override fun onStartCommand(intent: Intent?, flags: Int, startId: Int): Int {
        startAsForeground()
        if (view != null) return START_STICKY
        wm = getSystemService(WINDOW_SERVICE) as WindowManager
        val prefs = getSharedPreferences("max", MODE_PRIVATE)
        val d = resources.displayMetrics.density; val sz = intent?.getIntExtra("size", 56) ?: 56
        // Barrinha fina: largura ~45% e altura ~130% do tamanho escolhido
        val lp = WindowManager.LayoutParams((sz * 0.45f * d).toInt(), (sz * 1.3f * d).toInt(),
            if (Build.VERSION.SDK_INT >= 26) WindowManager.LayoutParams.TYPE_APPLICATION_OVERLAY else @Suppress("DEPRECATION") WindowManager.LayoutParams.TYPE_PHONE,
            WindowManager.LayoutParams.FLAG_NOT_FOCUSABLE or WindowManager.LayoutParams.FLAG_LAYOUT_NO_LIMITS, PixelFormat.TRANSLUCENT).apply {
            gravity = Gravity.END or Gravity.TOP; x = 0; y = prefs.getInt("y", 600)
        }
        view = ImageView(this).apply { setImageResource(R.drawable.max_bubble); scaleType = ImageView.ScaleType.FIT_XY; alpha = intent?.getFloatExtra("alpha", 1f) ?: 1f }
        var sy = 0f; var oy = 0; var moved = false
        view!!.setOnTouchListener { v, e ->
            when (e.action) {
                MotionEvent.ACTION_DOWN -> { sy = e.rawY; oy = lp.y; moved = false }
                MotionEvent.ACTION_MOVE -> { val d = (e.rawY - sy).toInt(); if (abs(d) > 10) moved = true; if (moved) { lp.y = oy + d; wm.updateViewLayout(v, lp) } }
                MotionEvent.ACTION_UP -> if (moved) prefs.edit().putInt("y", lp.y).apply() else
                    startActivity(Intent(this, MiniChatActivity::class.java).addFlags(Intent.FLAG_ACTIVITY_NEW_TASK or Intent.FLAG_ACTIVITY_SINGLE_TOP))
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
            .setContentText("Toque no mascote para conversar").setOngoing(true).build()
        if (Build.VERSION.SDK_INT >= 34) startForeground(1, n, ServiceInfo.FOREGROUND_SERVICE_TYPE_SPECIAL_USE) else startForeground(1, n)
    }

    override fun onDestroy() { view?.let { wm.removeView(it) }; view = null; super.onDestroy() }
}
