package com.bookme

import com.facebook.react.ReactPackage
import com.facebook.react.bridge.NativeModule
import com.facebook.react.bridge.ReactApplicationContext
import com.facebook.react.uimanager.ViewManager

// Regista os módulos nativos da app (é adicionado em MainApplication.kt)
class BookMePackage : ReactPackage {

  // Forma "clássica" de registar módulos; continua a funcionar na nova arquitetura do React Native
  @Suppress("OVERRIDE_DEPRECATION")
  override fun createNativeModules(reactContext: ReactApplicationContext): List<NativeModule> =
    listOf(AccelerometerModule(reactContext), SessionStorageModule(reactContext))

  override fun createViewManagers(
    reactContext: ReactApplicationContext
  ): List<ViewManager<in Nothing, in Nothing>> = emptyList()
}
