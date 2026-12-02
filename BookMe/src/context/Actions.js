import { searchBooks } from '../services/GoogleBooksService';

// Catálogo
export const FETCH_BOOKS_STARTED = 'FETCH_BOOKS_STARTED';
export const FETCH_BOOKS_SUCCESS = 'FETCH_BOOKS_SUCCESS';
export const FETCH_BOOKS_FAILURE = 'FETCH_BOOKS_FAILURE';

// Pedido começou
export const fetchBooksStarted = () => {
  return {
    type: FETCH_BOOKS_STARTED,
  };
};

// Pedido com sucesso
export const fetchBooksSuccess = (books) => {
  return {
    type: FETCH_BOOKS_SUCCESS,
    payload: {
      books: books,
    },
  };
};

// Pedido falhou
export const fetchBooksFailure = (error) => {
  return {
    type: FETCH_BOOKS_FAILURE,
    payload: {
      error: error,
    },
  };
};

// Pesquisar livros
export const fetchBooks = async (dispatch, query) => {
  dispatch(fetchBooksStarted());
  try {
    const books = await searchBooks(query);
    dispatch(fetchBooksSuccess(books));
  } catch (error) {
    dispatch(fetchBooksFailure(error.message));
  }
};
