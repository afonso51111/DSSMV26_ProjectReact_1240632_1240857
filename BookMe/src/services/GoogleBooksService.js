// Google Books API
const BASE_URL = 'https://www.googleapis.com/books/v1';
const PAGE_SIZE = 20;

// Resultado da Google -> livro
const toBook = (item) => {
  const info = item.volumeInfo || {};
  const thumbnail = info.imageLinks ? info.imageLinks.thumbnail : null;

  return {
    id: item.id,
    title: info.title || 'Sem título',
    authors: info.authors ? info.authors.join(', ') : 'Autor desconhecido',
    description: info.description || null,
    pageCount: info.pageCount || null,
    // http -> https
    coverUrl: thumbnail ? thumbnail.replace('http:', 'https:') : null,
  };
};

// Pesquisar livros
export const searchBooks = async (query) => {
  const url = `${BASE_URL}/volumes?q=${encodeURIComponent(query)}&maxResults=${PAGE_SIZE}`;

  const response = await fetch(url);
  if (!response.ok) {
    throw new Error('Erro ' + response.status + ' ao pesquisar livros.');
  }

  const json = await response.json();
  // Sem resultados
  if (!json.items) {
    return [];
  }
  return json.items.map(toBook);
};
