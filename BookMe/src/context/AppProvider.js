import React, { useReducer } from 'react';
import { Provider } from './AppContext';
import reducer from './Reducer';

// Estado inicial da aplicação.
// Cada parte (books, loans, favorites) guarda: se está a carregar, o erro e os dados.
const initialState = {
  books: { loading: false, error: null, data: [] },
  loans: { loading: false, error: null, data: [] },
  favorites: { loading: false, error: null, data: [] },
};

// O AppProvider envolve a aplicação toda (no App.js).
// O useReducer guarda o estado e dá-nos a função dispatch, que envia as ações para o reducer.
const AppProvider = (props) => {
  const [state, dispatch] = useReducer(reducer, initialState);

  return (
    <Provider value={{ state: state, dispatch: dispatch }}>
      {props.children}
    </Provider>
  );
};

export default AppProvider;
