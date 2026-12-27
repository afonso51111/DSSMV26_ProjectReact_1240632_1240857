import ShakeDetector, { getGForce, GRAVITY_EARTH } from '../src/utils/ShakeDetector';

describe('ShakeDetector', () => {
  test('parado, o telemóvel mede 1 g (só a gravidade)', () => {
    expect(getGForce(0, 0, GRAVITY_EARTH)).toBeCloseTo(1);
  });

  test('um movimento brusco conta como abanão', () => {
    const onShake = jest.fn();
    const detector = new ShakeDetector(onShake);
    detector.process(30, 0, 0, 5000);
    expect(onShake).toHaveBeenCalledTimes(1);
  });

  test('parado ou a andar não conta como abanão', () => {
    const onShake = jest.fn();
    const detector = new ShakeDetector(onShake);
    detector.process(0, 0, GRAVITY_EARTH, 5000);
    detector.process(3, 4, 12, 6000); // cerca de 1.6 g
    expect(onShake).not.toHaveBeenCalled();
  });

  test('um só gesto não conta várias vezes (1 segundo entre abanões)', () => {
    const onShake = jest.fn();
    const detector = new ShakeDetector(onShake);
    detector.process(30, 0, 0, 5000);
    detector.process(30, 0, 0, 5500);
    expect(onShake).toHaveBeenCalledTimes(1);
    detector.process(30, 0, 0, 6100);
    expect(onShake).toHaveBeenCalledTimes(2);
  });
});
