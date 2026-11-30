package com.suichanwa.notesapp

import android.app.Activity
import android.content.Intent
import android.speech.RecognizerIntent
import com.facebook.react.bridge.BaseActivityEventListener
import com.facebook.react.bridge.Promise
import com.facebook.react.bridge.ReactApplicationContext
import com.facebook.react.bridge.ReactContextBaseJavaModule
import com.facebook.react.bridge.ReactMethod
import java.util.Locale

class SpeechDictationModule(reactContext: ReactApplicationContext) :
  ReactContextBaseJavaModule(reactContext) {

  private var pendingPromise: Promise? = null

  companion object {
    private const val REQUEST_CODE_SPEECH = 9182
  }

  private val activityEventListener = object : BaseActivityEventListener() {
    override fun onActivityResult(
      activity: Activity?,
      requestCode: Int,
      resultCode: Int,
      data: Intent?
    ) {
      if (requestCode != REQUEST_CODE_SPEECH) return
      val promise = pendingPromise ?: return
      pendingPromise = null

      if (resultCode == Activity.RESULT_OK && data != null) {
        val matches = data.getStringArrayListExtra(RecognizerIntent.EXTRA_RESULTS)
        val spoken = matches?.firstOrNull()?.trim() ?: ""
        promise.resolve(spoken)
      } else {
        promise.resolve("")
      }
    }
  }

  init {
    reactContext.addActivityEventListener(activityEventListener)
  }

  override fun getName(): String = "SpeechDictation"

  @ReactMethod
  fun startDictation(prompt: String?, promise: Promise) {
    val activity = currentActivity
    if (activity == null) {
      promise.reject("NO_ACTIVITY", "No active screen available for voice dictation.")
      return
    }

    pendingPromise?.resolve("")
    pendingPromise = promise

    try {
      val intent = Intent(RecognizerIntent.ACTION_RECOGNIZE_SPEECH).apply {
        putExtra(
          RecognizerIntent.EXTRA_LANGUAGE_MODEL,
          RecognizerIntent.LANGUAGE_MODEL_FREE_FORM
        )
        putExtra(RecognizerIntent.EXTRA_LANGUAGE, Locale.getDefault())
        putExtra(RecognizerIntent.EXTRA_PROMPT, prompt ?: "Speak your note...")
        putExtra(RecognizerIntent.EXTRA_MAX_RESULTS, 1)
      }
      activity.startActivityForResult(intent, REQUEST_CODE_SPEECH)
    } catch (e: Exception) {
      pendingPromise = null
      promise.reject(
        "SPEECH_UNAVAILABLE",
        "Voice dictation is not available on this device.",
        e
      )
    }
  }
}
