import React from 'react';

// O Context é o "sítio" onde fica o estado global da aplicação (a Store do Flux).
// Qualquer componente pode ler o estado e enviar ações com useContext(AppContext).
const AppContext = React.createContext();

export const { Provider } = AppContext;
export default AppContext;
