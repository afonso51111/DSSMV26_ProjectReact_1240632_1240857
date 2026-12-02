import {
  FETCH_BOOKS_STARTED,
  FETCH_BOOKS_SUCCESS,
  FETCH_BOOKS_FAILURE,
} from './Actions';

// Devolve o novo estado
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
