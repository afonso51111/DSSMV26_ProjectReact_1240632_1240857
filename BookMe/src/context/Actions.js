// Ações do Flux: objetos { type, payload } que descrevem o que aconteceu.
// Os componentes criam ações com estas funções e enviam-nas com dispatch().

// ---------- Catálogo (livros da Google Books) ----------
export const FETCH_BOOKS_STARTED = 'FETCH_BOOKS_STARTED';
export const FETCH_BOOKS_SUCCESS = 'FETCH_BOOKS_SUCCESS';
export const FETCH_BOOKS_FAILURE = 'FETCH_BOOKS_FAILURE';

// O pedido à API começou (o ecrã pode mostrar "a carregar")
export const fetchBooksStarted = () => {
  return {
    type: FETCH_BOOKS_STARTED,
  };
};

// O pedido terminou com sucesso: a lista de livros vai no payload
export const fetchBooksSuccess = (books) => {
  return {
    type: FETCH_BOOKS_SUCCESS,
    payload: {
      books: books,
    },
  };
};

// O pedido falhou: a mensagem de erro vai no payload
export const fetchBooksFailure = (error) => {
  return {
    type: FETCH_BOOKS_FAILURE,
    payload: {
      error: error,
    },
  };
};
