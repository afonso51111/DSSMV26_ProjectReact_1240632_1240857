import { NativeModules, DeviceEventEmitter } from 'react-native';

// Acesso ao acelerómetro do telemóvel
// O React Native não tem acelerómetro, por isso a app tem um módulo nativo próprio em Kotlin
// (android/app/src/main/java/com/bookme/AccelerometerModule.kt), que usa o SensorManager do Android
// e envia cada leitura para o JavaScript com o evento "accelerometerChanged".
const nativeAccelerometer = NativeModules.Accelerometer;

export const ACCELEROMETER_EVENT = 'accelerometerChanged';

// false se o telemóvel não tiver acelerómetro (ou se o módulo nativo não existir, ex.: iOS)
export const isAccelerometerAvailable = async () => {
  if (!nativeAccelerometer) {
    return false;
  }
  try {
    return await nativeAccelerometer.isAvailable();
  } catch (error) {
    return false;
  }
};

// Começa a ouvir o sensor; onChange(x, y, z) é chamado a cada leitura
// Devolve uma função que desliga o sensor (para não gastar bateria)
export const startAccelerometer = (onChange) => {
  const subscription = DeviceEventEmitter.addListener(ACCELEROMETER_EVENT, (values) =>
    onChange(values.x, values.y, values.z),
  );
  nativeAccelerometer.start();

  return () => {
    nativeAccelerometer.stop();
    subscription.remove();
  };
};
