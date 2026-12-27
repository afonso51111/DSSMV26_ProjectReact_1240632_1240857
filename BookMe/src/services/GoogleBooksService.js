import { GOOGLE_BOOKS_BASE_URL, GOOGLE_BOOKS_API_KEY } from '../config';
import { today } from './LibraryRules';
import JavaRandom from '../utils/JavaRandom';

// Google Books API: só leitura (pesquisar livros, ver um livro e o livro do dia)

// Quantos livros pedimos de cada vez no catálogo (uma "página")
export const PAGE_SIZE = 20;

// Temas de onde sai o livro do dia (os mesmos da app Android)
export const DAILY_BOOK_SUBJECTS = [
  'fiction', 'fantasy', 'mystery', 'science fiction', 'romance',
  'history', 'biography', 'adventure', 'poetry', 'classics',
];
const DAILY_BOOK_RESULTS = 20;

// A Google pode enviar a descrição com HTML (<p>, <br>, <b>...): fica só o texto
export const toPlainText = (html) => {
  if (!html) {
    return null;
  }
  return html
    .replace(/<br\s*\/?>/gi, '\n')
    .replace(/<\/p>/gi, '\n\n')
    .replace(/<[^>]+>/g, '')
    .replace(/&nbsp;/g, ' ')
    .replace(/&quot;/g, '"')
    .replace(/&#39;/g, "'")
    .replace(/&lt;/g, '<')
    .replace(/&gt;/g, '>')
    .replace(/&amp;/g, '&')
    .trim();
};

// Usamos o ISBN-13 e, se não houver, o ISBN-10
const getIsbn = (info) => {
  const identifiers = info.industryIdentifiers || [];
  const isbn13 = identifiers.find((identifier) => identifier.type === 'ISBN_13');
  const isbn10 = identifiers.find((identifier) => identifier.type === 'ISBN_10');
  if (isbn13) {
    return isbn13.identifier;
  }
  return isbn10 ? isbn10.identifier : null;
};

// Resultado da Google -> livro da app
export const toBook = (item) => {
  const info = item.volumeInfo || {};
  const thumbnail = info.imageLinks ? info.imageLinks.thumbnail : null;

  return {
    id: item.id,
    title: info.title || 'Sem título',
    authors: info.authors ? info.authors.join(', ') : 'Autor desconhecido',
    isbn: getIsbn(info),
    description: toPlainText(info.description),
    pageCount: info.pageCount || null,
    // A Google devolve as capas em http; o Android bloqueia http por defeito
    coverUrl: thumbnail ? thumbnail.replace('http:', 'https:') : null,
  };
};

// GET com a chave no URL
const get = async (path) => {
  const separator = path.includes('?') ? '&' : '?';
  const response = await fetch(GOOGLE_BOOKS_BASE_URL + path + separator + 'key=' + GOOGLE_BOOKS_API_KEY);
  if (!response.ok) {
    throw new Error('Erro ' + response.status + ' na Google Books.');
  }
  return response.json();
};

// Uma página da pesquisa: startIndex = 0 é a primeira, 20 a segunda, 40 a terceira...
// Lista vazia = não há mais livros para esta pesquisa (sem resultados a Google não envia "items")
export const searchBooks = async (query, startIndex = 0, maxResults = PAGE_SIZE) => {
  const json = await get(
    'volumes?q=' + encodeURIComponent(query) + '&startIndex=' + startIndex + '&maxResults=' + maxResults,
  );
  return (json.items || []).filter((item) => item.volumeInfo).map(toBook);
};

// Um livro completo pelo id da Google
// Usado nos detalhes quando o livro vem dos favoritos, que só guardam título, autores e capa
export const getBookById = async (id) => {
  const item = await get('volumes/' + encodeURIComponent(id));
  if (!item || !item.volumeInfo) {
    throw new Error('Livro não encontrado.');
  }
  return toBook(item);
};

// Tema e posição do livro do dia: a data de hoje (ex.: 20261227) é a semente do Random
// No mesmo dia sai sempre o mesmo; no dia seguinte a semente muda e sai outro
export const getDailyBookChoice = (date) => {
  const random = new JavaRandom(Number(date.replace(/-/g, '')));
  const subject = DAILY_BOOK_SUBJECTS[random.nextInt(DAILY_BOOK_SUBJECTS.length)];
  const position = random.nextInt(DAILY_BOOK_RESULTS);
  return { subject: subject, position: position };
};

// UC8 - Livro do dia (igual para todos os utilizadores durante o dia todo)
export const getDailyBook = async () => {
  const { subject, position } = getDailyBookChoice(today());
  const books = await searchBooks('subject:' + subject, 0, DAILY_BOOK_RESULTS);
  if (books.length === 0) {
    throw new Error('Não foi possível encontrar o livro do dia.');
  }
  // Se a Google devolver menos livros do que o esperado, o % evita sair da lista
  return books[position % books.length];
};
