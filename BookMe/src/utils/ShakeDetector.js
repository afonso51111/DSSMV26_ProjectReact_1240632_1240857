// Deteta quando o telemóvel é abanado, a partir dos valores do acelerómetro (a mesma lógica da app Android)
//
// O acelerómetro dá a aceleração nos 3 eixos (x, y, z) em m/s².
// Parado, o telemóvel mede só a gravidade (cerca de 9.8 m/s², ou seja 1 g).
// Calculamos a força total em "g": sqrt(x² + y² + z²) / 9.8
// Se passar de SHAKE_THRESHOLD_G, consideramos que houve um abanão.

export const GRAVITY_EARTH = 9.80665;

// 2.7 g: um movimento brusco, mas que não dispara só por andar com o telemóvel
export const SHAKE_THRESHOLD_G = 2.7;

// Tempo mínimo entre dois abanões, para um só gesto não contar várias vezes
export const MIN_TIME_BETWEEN_SHAKES_MS = 1000;

// Força total em "g"
export const getGForce = (x, y, z) => {
  const gX = x / GRAVITY_EARTH;
  const gY = y / GRAVITY_EARTH;
  const gZ = z / GRAVITY_EARTH;
  return Math.sqrt(gX * gX + gY * gY + gZ * gZ);
};

export default class ShakeDetector {
  // onShake: função chamada quando há um abanão
  constructor(onShake) {
    this.onShake = onShake;
    this.lastShakeTime = 0;
  }

  // Chamado com cada leitura do acelerómetro (nos testes chamamos com valores inventados)
  process(x, y, z, now = Date.now()) {
    if (getGForce(x, y, z) > SHAKE_THRESHOLD_G) {
      if (now - this.lastShakeTime > MIN_TIME_BETWEEN_SHAKES_MS) {
        this.lastShakeTime = now;
        this.onShake();
      }
    }
  }
}
