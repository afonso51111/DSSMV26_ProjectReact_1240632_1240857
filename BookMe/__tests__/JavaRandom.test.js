import JavaRandom from '../src/utils/JavaRandom';
import { getDailyBookChoice, DAILY_BOOK_SUBJECTS } from '../src/services/GoogleBooksService';

// Valores obtidos com o java.util.Random do Java (new Random(seed).nextInt(...))
describe('JavaRandom', () => {
  test('dá os mesmos números que o Java', () => {
    const random = new JavaRandom(20261227);
    expect(random.nextInt(10)).toBe(6);
    expect(random.nextInt(20)).toBe(1);
    expect(random.nextInt(16)).toBe(15); // potência de 2
    expect(random.nextInt(7)).toBe(6);
    expect(random.nextInt(1000000007)).toBe(50821839);
  });

  test('outra semente, outros números (iguais ao Java)', () => {
    const random = new JavaRandom(20270101);
    expect(random.nextInt(10)).toBe(0);
    expect(random.nextInt(20)).toBe(10);
  });

  test('a mesma semente dá sempre os mesmos números', () => {
    const a = new JavaRandom(123);
    const b = new JavaRandom(123);
    for (let i = 0; i < 20; i++) {
      expect(a.nextInt(50)).toBe(b.nextInt(50));
    }
  });
});

describe('Livro do dia', () => {
  test('no mesmo dia escolhe sempre o mesmo tema e posição (como no Android)', () => {
    expect(getDailyBookChoice('2026-12-27')).toEqual({ subject: DAILY_BOOK_SUBJECTS[6], position: 1 });
    expect(getDailyBookChoice('2026-12-27')).toEqual(getDailyBookChoice('2026-12-27'));
  });

  test('noutro dia a escolha muda', () => {
    expect(getDailyBookChoice('2026-12-28')).toEqual({ subject: DAILY_BOOK_SUBJECTS[4], position: 12 });
  });
});
