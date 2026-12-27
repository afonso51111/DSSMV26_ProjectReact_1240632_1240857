# Documentação - BookMe (React Native)

Os diagramas estão em PlantUML (`.puml`); as imagens geradas estão em `images/`.

## Análise

| Diagrama | Ficheiro |
|---|---|
| Casos de uso | `UCs/UCs.puml` |
| Modelo de domínio | `DM.puml` |
| Diagramas de sequência de sistema (SSD), UC1 a UC14 | `UCs/UCn-SSD.puml` |

### Casos de uso

| UC | Nome | Estado |
|---|---|---|
| UC1 | Listar livros (com scroll infinito) | Implementado |
| UC2 | Consultar detalhes de um livro | Implementado |
| UC3 | Pesquisar livros (pesquisa automática) | Implementado |
| UC4 | Requisitar livro | Implementado |
| UC5 | Devolver livro | Implementado |
| UC6 | Consultar empréstimos ativos | Implementado |
| UC7 | Consultar histórico de empréstimos | Implementado |
| UC8 | Ver o livro do dia (abanar o telemóvel) | Implementado |
| UC9 | Criar conta | Implementado |
| UC10 | Entrar na conta | Implementado |
| UC11 | Terminar sessão | Implementado |
| UC12 | Adicionar / remover favorito | Implementado |
| UC13 | Consultar favoritos | Implementado |
| UC14 | Renovar empréstimo | Implementado |

## Design

| Diagrama | Ficheiro |
|---|---|
| Arquitetura Flux | `FluxDiagram.puml` |
| Módulos (ficheiros e funções) | `CD.puml` |
| Componentes | `ComponentDiagram.puml` |
| Implantação | `DeploymentDiagram.puml` |
| Diagramas de sequência (SD), UC1 a UC14 | `UCs/UCn-SD.puml` |

## Arquitetura Flux

1. O ecrã (View) chama uma ação, por exemplo `requestLoan(dispatch, book, userId)`.
2. A ação faz o pedido à API através dos serviços (`AuthService`, `GoogleBooksService`, `RestDbService`).
3. A ação envia o resultado com `dispatch({ type, payload })`.
4. O `Reducer` recebe o estado atual e a ação e devolve um estado novo.
5. O `AppProvider` (Store) guarda o estado com `useReducer` e partilha-o através do Context.
6. Os ecrãs leem o estado com `useContext(AppContext)` e são redesenhados quando ele muda.

O estado da Store está dividido em: `auth` (sessão), `books` (catálogo e paginação), `details`
(exemplares e favorito do livro aberto), `loans`, `favorites`, `dailyBook` e `operation`
(operação em curso, para desativar os botões).

O `App.js` escolhe os ecrãs a mostrar conforme `state.auth.user`: sem sessão mostra Login e Signup;
com sessão mostra a Home e os restantes ecrãs.

## Serviços externos

| Serviço | Utilização | Operações |
|---|---|---|
| Firebase Authentication (API REST) | Criar conta, entrar | POST |
| Google Books API | Catálogo, pesquisa, livro completo e livro do dia | GET |
| RestDB (`loans`, `favorites`) | Empréstimos e favoritos | GET, POST, PATCH, DELETE |

São os mesmos serviços da app Android, por isso as duas apps partilham contas, empréstimos e favoritos.

## Módulos nativos (Kotlin)

O React Native não tem acelerómetro nem armazenamento local, por isso a app tem dois módulos nativos
em `android/app/src/main/java/com/bookme/`, registados em `BookMePackage.kt`:

| Módulo | Utilização |
|---|---|
| `AccelerometerModule` | Lê o acelerómetro (`SensorManager`) e envia cada leitura para o JavaScript (evento `accelerometerChanged`). A deteção do abanão é feita em `src/utils/ShakeDetector.js`. |
| `SessionStorageModule` | Guarda o utilizador com sessão iniciada nas `SharedPreferences`, para não ter de entrar sempre que abre a app. |

## Testes

Os testes unitários estão em `__tests__/` e correm com `npm test` (Jest). Usam um servidor falso
(`__tests__/helpers/fakeServer.js`) no lugar do RestDB, da Google Books e do Firebase, por isso não precisam de internet.

| Ficheiro | O que testa |
|---|---|
| `LibraryRules.test.js` | Exemplares (iguais ao Android), datas |
| `JavaRandom.test.js` | Random igual ao do Java e escolha do livro do dia |
| `ShakeDetector.test.js` | Deteção do abanão |
| `Validation.test.js` | Formulários de entrar e criar conta |
| `Services.test.js` | Google Books, CRUD do RestDB, Firebase |
| `Reducer.test.js` | Novo estado para cada ação |
| `Actions.test.js` | Regras da biblioteca e fluxo completo das ações |
| `Screens.test.js`, `App.test.tsx` | Os ecrãs mostram os dados certos |
