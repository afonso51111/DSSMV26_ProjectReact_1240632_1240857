import React, { useReducer } from 'react';
import { Provider } from './AppContext';
import reducer, { initialState } from './Reducer';

// Store: guarda o estado da app e fornece o estado e o dispatch a todos os ecrãs
const AppProvider = (props) => {
  const [state, dispatch] = useReducer(reducer, initialState);

  return (
    <Provider value={{ state: state, dispatch: dispatch }}>
      {props.children}
    </Provider>
  );
};

export default AppProvider;
