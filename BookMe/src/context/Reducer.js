import {
  FETCH_BOOKS_STARTED,
  FETCH_BOOKS_SUCCESS,
  FETCH_BOOKS_FAILURE,
  FETCH_DETAILS_STARTED,
  FETCH_DETAILS_SUCCESS,
  FETCH_DETAILS_FAILURE,
  FETCH_LOANS_STARTED,
  FETCH_LOANS_SUCCESS,
  FETCH_LOANS_FAILURE,
  FETCH_FAVORITES_STARTED,
  FETCH_FAVORITES_SUCCESS,
  FETCH_FAVORITES_FAILURE,
  OPERATION_STARTED,
  OPERATION_FINISHED,
  FAVORITE_CHANGED,
} from './Actions';

// Devolve o novo estado
// Nunca altera o estado antigo: cria sempre um objeto novo (...state)
const reducer = (state, action) => {
  switch (action.type) {
    // ---------- Catálogo ----------
    case FETCH_BOOKS_STARTED:
      return {
        ...state,
        books: { ...state.books, loading: true, error: null },
      };

    case FETCH_BOOKS_SUCCESS:
      return {
        ...state,
        books: { loading: false, error: null, data: action.payload.books },
      };

    case FETCH_BOOKS_FAILURE:
      return {
        ...state,
        books: { ...state.books, loading: false, error: action.payload.error },
      };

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
