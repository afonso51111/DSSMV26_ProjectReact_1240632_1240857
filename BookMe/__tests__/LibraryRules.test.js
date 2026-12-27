import {
  getTotalCopies,
  addDays,
  isBeforeToday,
  today,
  LOAN_DAYS,
  MAX_ACTIVE_LOANS,
} from '../src/services/LibraryRules';

describe('LibraryRules', () => {
  test('as regras são as mesmas da app Android', () => {
    expect(LOAN_DAYS).toBe(14);
    expect(MAX_ACTIVE_LOANS).toBe(3);
  });

  // Valores calculados com o hashCode() do Java, na app Android
  test('número de exemplares igual ao da app Android', () => {
    expect(getTotalCopies('livro123')).toBe(3);
    expect(getTotalCopies('zyTsyAAAQBAJ')).toBe(5);
    expect(getTotalCopies('abc')).toBe(5);
    expect(getTotalCopies('xyz-123')).toBe(4);
  });

  test('exemplares estão sempre entre 1 e 5', () => {
    ['a', 'b', 'zz', '___', 'AAAAAAAAAAAAAAAA', '-1', 'Ω'].forEach((id) => {
      const copies = getTotalCopies(id);
      expect(copies).toBeGreaterThanOrEqual(1);
      expect(copies).toBeLessThanOrEqual(5);
    });
  });

  test('somar dias a uma data', () => {
    expect(addDays('2026-10-28', 14)).toBe('2026-11-11');
    expect(addDays('2026-12-25', 14)).toBe('2027-01-08');
    expect(addDays('2028-02-20', 14)).toBe('2028-03-05'); // ano bissexto
  });

  test('today() está no formato aaaa-mm-dd', () => {
    expect(today()).toMatch(/^\d{4}-\d{2}-\d{2}$/);
  });

  test('isBeforeToday compara as datas', () => {
    expect(isBeforeToday('2000-01-01')).toBe(true);
    expect(isBeforeToday(today())).toBe(false);
    expect(isBeforeToday('2999-01-01')).toBe(false);
    expect(isBeforeToday(null)).toBe(false);
  });
});
