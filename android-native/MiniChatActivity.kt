package com.max.assistente

import android.os.Bundle
import android.view.Gravity
import android.view.WindowManager
import com.getcapacitor.BridgeActivity

/** Cartão pequeno de conversa que abre por cima de qualquer app ao tocar no Max. */
class MiniChatActivity : BridgeActivity() {
    override fun onCreate(savedInstanceState: Bundle?) {
        registerPlugin(MaxNativePlugin::class.java)
        super.onCreate(savedInstanceState)
        val dm = resources.displayMetrics
        val island = intent.getStringExtra("mode") == "ilha"
        window.setLayout((dm.widthPixels * (if (island) 0.94 else 0.86)).toInt(), (dm.heightPixels * 0.5).toInt())
        window.attributes = window.attributes.apply {
            if (island) { gravity = Gravity.TOP or Gravity.CENTER_HORIZONTAL; y = (48 * dm.density).toInt() }
            else { gravity = Gravity.TOP or Gravity.END; x = (40 * dm.density).toInt()
                y = (intent.getIntExtra("y", dm.heightPixels / 3) - 80 * dm.density).toInt().coerceIn(40, (dm.heightPixels * 0.45).toInt()) }
        }
        window.addFlags(WindowManager.LayoutParams.FLAG_DIM_BEHIND)
        window.setDimAmount(0.2f)
        setFinishOnTouchOutside(true)
    }
}
