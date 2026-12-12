package com.max.assistente

import android.os.Bundle
import android.view.Gravity
import android.view.WindowManager
import com.getcapacitor.BridgeActivity

/** Janela pequena de conversa que abre por cima de qualquer app ao tocar na barrinha do Max. */
class MiniChatActivity : BridgeActivity() {
    override fun onCreate(savedInstanceState: Bundle?) {
        registerPlugin(MaxNativePlugin::class.java)
        super.onCreate(savedInstanceState)
        val dm = resources.displayMetrics
        window.setLayout((dm.widthPixels * 0.9).toInt(), (dm.heightPixels * 0.62).toInt())
        window.setGravity(Gravity.BOTTOM or Gravity.END)
        window.addFlags(WindowManager.LayoutParams.FLAG_DIM_BEHIND)
        window.setDimAmount(0.25f)
        setFinishOnTouchOutside(true)
    }
}
