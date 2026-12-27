import reducer, { initialState } from '../src/context/Reducer';
import * as Actions from '../src/context/Actions';

describe('Reducer', () => {
  test('não altera o estado antigo (cria sempre um novo)', () => {
    const before = initialState;
    const after = reducer(before, Actions.operationStarted());
    expect(after).not.toBe(before);
    expect(before.operation.loading).toBe(false);
    expect(after.operation.loading).toBe(true);
    // As outras partes continuam iguais
    expect(after.books).toBe(before.books);
  });

  test('ação desconhecida devolve o mesmo estado', () => {
    expect(reducer(initialState, { type: 'QUALQUER' })).toBe(initialState);
  });

  test('sessão: restaurar, entrar e sair', () => {
    const user = { uid: 'u1', name: 'Ana', email: 'ana@isep.pt' };
    let state = reducer(initialState, Actions.sessionRestored(null));
    expect(state.auth).toEqual({ restoring: false, loading: false, user: null });

    state = reducer(state, Actions.authStarted());
    expect(state.auth.loading).toBe(true);
    state = reducer(state, Actions.authSuccess(user));
    expect(state.auth.user).toBe(user);

    // Ao sair não fica nada do utilizador anterior
    state = reducer(state, Actions.fetchLoansSuccess([{ _id: '1' }]));
    state = reducer(state, Actions.loggedOut());
    expect(state.auth.user).toBeNull();
    expect(state.loans.data).toEqual([]);
  });

  test('catálogo: primeira página e páginas seguintes', () => {
    let state = reducer(initialState, Actions.fetchBooksStarted('harry'));
    expect(state.books.loading).toBe(true);
    expect(state.books.query).toBe('harry');

    state = reducer(state, Actions.fetchBooksSuccess('harry', [{ id: 'a' }], 20, true));
    expect(state.books.data).toEqual([{ id: 'a' }]);
    expect(state.books.nextStartIndex).toBe(20);

    state = reducer(state, Actions.fetchMoreBooksStarted('harry'));
    expect(state.books.loadingMore).toBe(true);
    state = reducer(state, Actions.fetchMoreBooksSuccess('harry', [{ id: 'b' }], 40, true));
    expect(state.books.data.map((book) => book.id)).toEqual(['a', 'b']);
    expect(state.books.loadingMore).toBe(false);
  });

  test('catálogo: respostas de uma pesquisa antiga são ignoradas', () => {
    let state = reducer(initialState, Actions.fetchBooksStarted('har'));
    state = reducer(state, Actions.fetchBooksStarted('harry'));
    const after = reducer(state, Actions.fetchBooksSuccess('har', [{ id: 'velho' }], 20, true));
    expect(after).toBe(state);
  });

  test('catálogo: erro ao carregar mais páginas deixa de pedir', () => {
    let state = reducer(initialState, Actions.fetchBooksStarted('x'));
    state = reducer(state, Actions.fetchBooksSuccess('x', [{ id: 'a' }], 20, true));
    state = reducer(state, Actions.fetchMoreBooksFailure('x'));
    expect(state.books.hasMore).toBe(false);
    expect(state.books.data).toHaveLength(1);
  });

  test('detalhes: exemplares, favorito e livro completo', () => {
    let state = reducer(initialState, Actions.fetchDetailsStarted());
    expect(state.details.loading).toBe(true);
    state = reducer(state, Actions.fetchDetailsSuccess(3, 2, null));
    expect(state.details).toMatchObject({ loading: false, totalCopies: 3, availableCopies: 2 });
    state = reducer(state, Actions.favoriteChanged({ _id: 'f1' }));
    expect(state.details.favorite._id).toBe('f1');
    state = reducer(state, Actions.fullBookLoaded({ id: 'b1' }));
    expect(state.details.book.id).toBe('b1');
    // O favorito e o livro não se perdem ao voltar a verificar os exemplares
    state = reducer(state, Actions.fetchDetailsStarted());
    expect(state.details.book.id).toBe('b1');
  });

  test('erros ficam guardados no estado', () => {
    expect(reducer(initialState, Actions.fetchLoansFailure('Erro 500')).loans.error).toBe('Erro 500');
    expect(reducer(initialState, Actions.fetchFavoritesFailure('Erro')).favorites.error).toBe('Erro');
    expect(reducer(initialState, Actions.fetchDailyBookFailure('Erro')).dailyBook.error).toBe('Erro');
  });

  test('livro do dia', () => {
    let state = reducer(initialState, Actions.fetchDailyBookStarted());
    expect(state.dailyBook.loading).toBe(true);
    state = reducer(state, Actions.fetchDailyBookSuccess({ id: 'd' }));
    expect(state.dailyBook).toEqual({ loading: false, error: null, data: { id: 'd' } });
  });
});
