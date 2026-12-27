package com.bookme

import android.content.Context
import com.facebook.react.bridge.Promise
import com.facebook.react.bridge.ReactApplicationContext
import com.facebook.react.bridge.ReactContextBaseJavaModule
import com.facebook.react.bridge.ReactMethod

// Módulo nativo que guarda pequenos textos no telemóvel (NativeModules.SessionStorage)
// Usa as SharedPreferences do Android. A app guarda aqui o utilizador com sessão iniciada,
// para não ser preciso entrar outra vez sempre que se abre a app (src/services/SessionStorage.js).
class SessionStorageModule(reactContext: ReactApplicationContext) :
  ReactContextBaseJavaModule(reactContext) {

  private val preferences =
    reactContext.getSharedPreferences(PREFERENCES_NAME, Context.MODE_PRIVATE)

  override fun getName(): String = NAME

  // Devolve o texto guardado, ou null se não existir
  @ReactMethod
  fun getItem(key: String, promise: Promise) {
    promise.resolve(preferences.getString(key, null))
  }

  @ReactMethod
  fun setItem(key: String, value: String, promise: Promise) {
    preferences.edit().putString(key, value).apply()
    promise.resolve(null)
  }

  @ReactMethod
  fun removeItem(key: String, promise: Promise) {
    preferences.edit().remove(key).apply()
    promise.resolve(null)
  }

  companion object {
    const val NAME = "SessionStorage"
    const val PREFERENCES_NAME = "bookme_session"
  }
}
