import {
  SESSION_RESTORED,
  AUTH_STARTED,
  AUTH_SUCCESS,
  AUTH_FAILURE,
  LOGGED_OUT,
  FETCH_BOOKS_STARTED,
  FETCH_BOOKS_SUCCESS,
  FETCH_BOOKS_FAILURE,
  FETCH_MORE_BOOKS_STARTED,
  FETCH_MORE_BOOKS_SUCCESS,
  FETCH_MORE_BOOKS_FAILURE,
  FETCH_DETAILS_STARTED,
  FETCH_DETAILS_SUCCESS,
  FETCH_DETAILS_FAILURE,
  FULL_BOOK_LOADED,
  FETCH_LOANS_STARTED,
  FETCH_LOANS_SUCCESS,
  FETCH_LOANS_FAILURE,
  FETCH_FAVORITES_STARTED,
  FETCH_FAVORITES_SUCCESS,
  FETCH_FAVORITES_FAILURE,
  FETCH_DAILY_BOOK_STARTED,
  FETCH_DAILY_BOOK_SUCCESS,
  FETCH_DAILY_BOOK_FAILURE,
  OPERATION_STARTED,
  OPERATION_FINISHED,
  FAVORITE_CHANGED,
} from './Actions';

// Estado inicial da app (a Store começa assim)
export const initialState = {
  // restoring = a verificar se há sessão guardada no telemóvel (ao abrir a app)
  auth: { restoring: true, loading: false, user: null },
  // query = pesquisa que está a ser mostrada; nextStartIndex/hasMore = paginação
  books: {
    query: null,
    loading: false,
    loadingMore: false,
    error: null,
    data: [],
    nextStartIndex: 0,
    hasMore: true,
  },
  // book = livro completo vindo da Google (quando se abre um favorito)
  details: { loading: false, error: null, totalCopies: 0, availableCopies: 0, favorite: null, book: null },
  loans: { loading: false, error: null, data: [] },
  favorites: { loading: false, error: null, data: [] },
  dailyBook: { loading: false, error: null, data: null },
  operation: { loading: false },
};

// Resposta de uma pesquisa antiga (ex.: "har" depois de "harry"): é ignorada
const isOldSearch = (state, action) => action.payload.query !== state.books.query;

// Devolve o novo estado
// Nunca altera o estado antigo: cria sempre um objeto novo (...state)
const reducer = (state, action) => {
  switch (action.type) {
    // ---------- Sessão ----------
    case SESSION_RESTORED:
      return {
        ...state,
        auth: { restoring: false, loading: false, user: action.payload.user },
      };

    case AUTH_STARTED:
      return { ...state, auth: { ...state.auth, loading: true } };

    case AUTH_SUCCESS:
      return { ...state, auth: { restoring: false, loading: false, user: action.payload.user } };

    case AUTH_FAILURE:
      return { ...state, auth: { ...state.auth, loading: false } };

    // Ao sair, a app volta ao estado inicial (não fica nada do utilizador anterior)
    case LOGGED_OUT:
      return { ...initialState, auth: { restoring: false, loading: false, user: null } };

    // ---------- Catálogo ----------
    // Pesquisa nova: a paginação volta ao início
    case FETCH_BOOKS_STARTED:
      return {
        ...state,
        books: { ...initialState.books, query: action.payload.query, loading: true, data: state.books.data },
      };

    case FETCH_BOOKS_SUCCESS:
      if (isOldSearch(state, action)) {
        return state;
      }
      return {
        ...state,
        books: {
          ...state.books,
          loading: false,
          error: null,
          data: action.payload.books,
          nextStartIndex: action.payload.nextStartIndex,
          hasMore: action.payload.hasMore,
        },
      };

    case FETCH_BOOKS_FAILURE:
      if (isOldSearch(state, action)) {
        return state;
      }
      return {
        ...state,
        books: { ...state.books, loading: false, error: action.payload.error, data: [], hasMore: false },
      };

    case FETCH_MORE_BOOKS_STARTED:
      if (isOldSearch(state, action)) {
        return state;
      }
      return { ...state, books: { ...state.books, loadingMore: true } };

    // Acrescenta os livros novos ao fim da lista
    case FETCH_MORE_BOOKS_SUCCESS:
      if (isOldSearch(state, action)) {
        return state;
      }
      return {
        ...state,
        books: {
          ...state.books,
          loadingMore: false,
          data: [...state.books.data, ...action.payload.books],
          nextStartIndex: action.payload.nextStartIndex,
          hasMore: action.payload.hasMore,
        },
      };

    case FETCH_MORE_BOOKS_FAILURE:
      if (isOldSearch(state, action)) {
        return state;
      }
      return { ...state, books: { ...state.books, loadingMore: false, hasMore: false } };

    // ---------- Detalhes ----------
    case FETCH_DETAILS_STARTED:
      return {
        ...state,
        details: { ...state.details, loading: true, error: null },
      };

    case FETCH_DETAILS_SUCCESS:
      return {
        ...state,
        details: {
          ...state.details,
          loading: false,
          error: null,
          totalCopies: action.payload.totalCopies,
          availableCopies: action.payload.availableCopies,
          favorite: action.payload.favorite,
        },
      };

    case FETCH_DETAILS_FAILURE:
      return {
        ...state,
        details: { ...state.details, loading: false, error: action.payload.error },
      };

    case FULL_BOOK_LOADED:
      return {
        ...state,
        details: { ...state.details, book: action.payload.book },
      };

    case FAVORITE_CHANGED:
      return {
        ...state,
        details: { ...state.details, favorite: action.payload.favorite },
      };

    // ---------- Empréstimos ----------
    case FETCH_LOANS_STARTED:
      return {
        ...state,
        loans: { ...state.loans, loading: true, error: null },
      };

    case FETCH_LOANS_SUCCESS:
      return {
        ...state,
        loans: { loading: false, error: null, data: action.payload.loans },
      };

    case FETCH_LOANS_FAILURE:
      return {
        ...state,
        loans: { ...state.loans, loading: false, error: action.payload.error },
      };

    // ---------- Favoritos ----------
    case FETCH_FAVORITES_STARTED:
      return {
        ...state,
        favorites: { ...state.favorites, loading: true, error: null },
      };

    case FETCH_FAVORITES_SUCCESS:
      return {
        ...state,
        favorites: { loading: false, error: null, data: action.payload.favorites },
      };

    case FETCH_FAVORITES_FAILURE:
      return {
        ...state,
        favorites: { ...state.favorites, loading: false, error: action.payload.error },
      };

    // ---------- Livro do dia ----------
    case FETCH_DAILY_BOOK_STARTED:
      return { ...state, dailyBook: { ...state.dailyBook, loading: true, error: null } };

    case FETCH_DAILY_BOOK_SUCCESS:
      return { ...state, dailyBook: { loading: false, error: null, data: action.payload.book } };

    case FETCH_DAILY_BOOK_FAILURE:
      return { ...state, dailyBook: { loading: false, error: action.payload.error, data: null } };

    // ---------- Operações ----------
    case OPERATION_STARTED:
      return { ...state, operation: { loading: true } };

    case OPERATION_FINISHED:
      return { ...state, operation: { loading: false } };

    default:
      return state;
  }
};

export default reducer;
