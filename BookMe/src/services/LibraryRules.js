// Regras da biblioteca (iguais às do projeto Android)

export const LOAN_DAYS = 14;
export const MAX_ACTIVE_LOANS = 3;
export const MAX_COPIES_PER_BOOK = 5;

export const STATUS_ACTIVE = 'ATIVO';
export const STATUS_RETURNED = 'DEVOLVIDO';

// Igual ao hashCode() de uma String em Java
const javaHashCode = (text) => {
  let hash = 0;
  for (let i = 0; i < text.length; i++) {
    // Math.imul e | 0 imitam a multiplicação de inteiros de 32 bits do Java
    hash = (Math.imul(31, hash) + text.charCodeAt(i)) | 0;
  }
  return hash;
};

// Exemplares de um livro (entre 1 e 5)
// A Google Books não tem stock, por isso é simulado a partir do id do livro:
// o mesmo livro tem sempre o mesmo número de exemplares (também na app Android)
export const getTotalCopies = (bookId) => {
  return Math.abs(javaHashCode(bookId) % MAX_COPIES_PER_BOOK) + 1;
};

// ---------- Datas no formato aaaa-mm-dd ----------

const pad = (n) => (n < 10 ? '0' + n : '' + n);

const format = (date) => {
  return date.getFullYear() + '-' + pad(date.getMonth() + 1) + '-' + pad(date.getDate());
};

export const today = () => format(new Date());

export const addDays = (text, days) => {
  const [year, month, day] = text.split('-').map(Number);
  const date = new Date(year, month - 1, day);
  date.setDate(date.getDate() + days);
  return format(date);
};

// As datas aaaa-mm-dd podem ser comparadas como texto
export const isBeforeToday = (text) => {
  return text != null && text < today();
};
