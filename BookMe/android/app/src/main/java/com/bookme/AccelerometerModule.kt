package com.bookme

import android.content.Context
import android.hardware.Sensor
import android.hardware.SensorEvent
import android.hardware.SensorEventListener
import android.hardware.SensorManager
import com.facebook.react.bridge.Arguments
import com.facebook.react.bridge.Promise
import com.facebook.react.bridge.ReactApplicationContext
import com.facebook.react.bridge.ReactContextBaseJavaModule
import com.facebook.react.bridge.ReactMethod

// Módulo nativo que dá acesso ao acelerómetro ao JavaScript (NativeModules.Accelerometer)
// Cada leitura do sensor (x, y, z em m/s²) é enviada para o JavaScript com o evento "accelerometerChanged".
// A deteção do abanão é feita no JavaScript (src/utils/ShakeDetector.js).
class AccelerometerModule(reactContext: ReactApplicationContext) :
  ReactContextBaseJavaModule(reactContext), SensorEventListener {

  private val sensorManager =
    reactContext.getSystemService(Context.SENSOR_SERVICE) as SensorManager
  private val accelerometer: Sensor? = sensorManager.getDefaultSensor(Sensor.TYPE_ACCELEROMETER)

  override fun getName(): String = NAME

  // Se o telemóvel não tiver acelerómetro, o ecrã mostra um botão em alternativa
  @ReactMethod
  fun isAvailable(promise: Promise) {
    promise.resolve(accelerometer != null)
  }

  // O sensor só fica ligado enquanto o ecrã do livro do dia está visível
  @ReactMethod
  fun start() {
    val sensor = accelerometer ?: return
    sensorManager.registerListener(this, sensor, SensorManager.SENSOR_DELAY_UI)
  }

  @ReactMethod
  fun stop() {
    sensorManager.unregisterListener(this)
  }

  // Chamado pelo Android sempre que o acelerómetro tem novos valores
  override fun onSensorChanged(event: SensorEvent) {
    val values = Arguments.createMap()
    values.putDouble("x", event.values[0].toDouble())
    values.putDouble("y", event.values[1].toDouble())
    values.putDouble("z", event.values[2].toDouble())
    reactApplicationContext.emitDeviceEvent(EVENT_NAME, values)
  }

  // Não precisamos de saber quando a precisão do sensor muda
  override fun onAccuracyChanged(sensor: Sensor?, accuracy: Int) {}

  // Se a app fechar, desliga o sensor
  override fun invalidate() {
    stop()
    super.invalidate()
  }

  companion object {
    const val NAME = "Accelerometer"
    const val EVENT_NAME = "accelerometerChanged"
  }
}
