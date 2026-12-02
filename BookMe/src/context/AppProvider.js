import React, { useReducer } from 'react';
import { Provider } from './AppContext';
import reducer from './Reducer';

// Estado inicial
const initialState = {
  books: { loading: false, error: null, data: [] },
  loans: { loading: false, error: null, data: [] },
  favorites: { loading: false, error: null, data: [] },
};

// Fornece estado e dispatch
const AppProvider = (props) => {
  const [state, dispatch] = useReducer(reducer, initialState);

  return (
    <Provider value={{ state: state, dispatch: dispatch }}>
      {props.children}
    </Provider>
  );
};

export default AppProvider;
