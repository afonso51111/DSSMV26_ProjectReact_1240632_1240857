import {
  FETCH_BOOKS_STARTED,
  FETCH_BOOKS_SUCCESS,
  FETCH_BOOKS_FAILURE,
} from './Actions';

// O reducer recebe o estado atual e uma ação, e devolve o NOVO estado.
// Nunca altera o estado antigo: cria uma cópia com ...state e muda só o necessário.
const reducer = (state, action) => {
  switch (action.type) {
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

    default:
      return state;
  }
};

export default reducer;
