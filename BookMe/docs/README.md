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
| UC1 | Listar livros | Implementado |
| UC2 | Consultar detalhes de um livro | Implementado |
| UC3 | Pesquisar livros | Implementado |
| UC4 | Requisitar livro | Implementado |
| UC5 | Devolver livro | Implementado |
| UC6 | Consultar empréstimos ativos | Implementado |
| UC7 | Consultar histórico de empréstimos | Implementado |
| UC8 | Ver o livro do dia (abanar o telemóvel) | Por implementar |
| UC9 | Criar conta | Por implementar |
| UC10 | Entrar na conta | Por implementar |
| UC11 | Terminar sessão | Por implementar |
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
| Diagramas de sequência (SD) dos casos de uso implementados | `UCs/UCn-SD.puml` |

Os SD de UC8 a UC11 são feitos quando esses casos de uso forem implementados.

## Arquitetura Flux

1. O ecrã (View) chama uma ação, por exemplo `requestLoan(dispatch, book)`.
2. A ação faz o pedido à API através dos serviços (`GoogleBooksService`, `RestDbService`).
3. A ação envia o resultado com `dispatch({ type, payload })`.
4. O `Reducer` recebe o estado atual e a ação e devolve um estado novo.
5. O `AppProvider` (Store) guarda o estado com `useReducer` e partilha-o através do Context.
6. Os ecrãs leem o estado com `useContext(AppContext)` e são redesenhados quando ele muda.

## Serviços externos

| Serviço | Utilização | Operações |
|---|---|---|
| Google Books API | Catálogo e pesquisa de livros | GET |
| RestDB (`loans`, `favorites`) | Empréstimos e favoritos | GET, POST, PATCH, DELETE |
