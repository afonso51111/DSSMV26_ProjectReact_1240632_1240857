import { createFakeServer, googleItem } from './helpers/fakeServer';
import reducer, { initialState } from '../src/context/Reducer';
import * as Actions from '../src/context/Actions';
import { getTotalCopies, today, addDays } from '../src/services/LibraryRules';
import { getDailyBookChoice } from '../src/services/GoogleBooksService';

// "Store" de teste: guarda o estado e aplica o reducer a cada dispatch, como o useReducer
const createStore = () => {
  const store = { state: initialState, actions: [] };
  store.dispatch = (action) => {
    store.actions.push(action.type);
    store.state = reducer(store.state, action);
  };
  return store;
};

// Livro com 5 exemplares (getTotalCopies('zyTsyAAAQBAJ') = 5) e outro com 3
const book5 = { id: 'zyTsyAAAQBAJ', title: 'Livro 5', authors: 'A', coverUrl: null };
const book3 = { id: 'livro123', title: 'Livro 3', authors: 'B', coverUrl: null };

let server;
let store;
beforeEach(() => {
  server = createFakeServer();
  global.fetch = server.fetchMock;
  store = createStore();
});

describe('Sessão', () => {
  test('criar conta, entrar e sair', async () => {
    const result = await Actions.register(store.dispatch, 'Ana', 'ana@isep.pt', '123456');
    expect(result).toEqual({ ok: true, message: 'Conta criada com sucesso!' });
    expect(store.state.auth.user.name).toBe('Ana');

    await Actions.logout(store.dispatch);
    expect(store.state.auth.user).toBeNull();

    // A sessão foi apagada: ao abrir a app outra vez não há utilizador
    await Actions.restoreSession(store.dispatch);
    expect(store.state.auth.user).toBeNull();

    const login = await Actions.login(store.dispatch, 'ana@isep.pt', '123456');
    expect(login.ok).toBe(true);
    expect(store.state.auth.loading).toBe(false);

    // A sessão ficou guardada
    await Actions.restoreSession(store.dispatch);
    expect(store.state.auth.user.email).toBe('ana@isep.pt');
  });

  test('password errada', async () => {
    const result = await Actions.login(store.dispatch, 'ana@isep.pt', 'x');
    expect(result).toEqual({ ok: false, message: 'Email ou password incorretos.' });
    expect(store.state.auth.user).toBeNull();
    expect(store.state.auth.loading).toBe(false);
  });
});

describe('Requisitar (UC4)', () => {
  test('cria o empréstimo com prazo de 14 dias', async () => {
    const result = await Actions.requestLoan(store.dispatch, book5, 'u1');
    expect(result.ok).toBe(true);
    expect(server.db.loans).toHaveLength(1);
    expect(server.db.loans[0]).toMatchObject({
      userId: 'u1',
      googleBookId: book5.id,
      status: 'ATIVO',
      loanDate: today(),
      dueDate: addDays(today(), 14),
    });
    // A operação começou e acabou
    expect(store.actions).toEqual(['OPERATION_STARTED', 'OPERATION_FINISHED']);
    expect(store.state.operation.loading).toBe(false);
  });

  test('não deixa requisitar o mesmo livro duas vezes', async () => {
    await Actions.requestLoan(store.dispatch, book5, 'u1');
    const result = await Actions.requestLoan(store.dispatch, book5, 'u1');
    expect(result).toEqual({ ok: false, message: 'Já tens este livro requisitado.' });
    expect(server.db.loans).toHaveLength(1);
  });

  test('não deixa requisitar sem exemplares disponíveis', async () => {
    for (let i = 0; i < getTotalCopies(book3.id); i++) {
      await Actions.requestLoan(store.dispatch, book3, 'outro' + i);
    }
    const result = await Actions.requestLoan(store.dispatch, book3, 'u1');
    expect(result).toEqual({ ok: false, message: 'Não há exemplares disponíveis deste livro.' });
  });

  test('máximo de 3 empréstimos ativos', async () => {
    for (let i = 0; i < 3; i++) {
      await Actions.requestLoan(store.dispatch, { ...book5, id: 'livro' + i }, 'u1');
    }
    const result = await Actions.requestLoan(store.dispatch, book5, 'u1');
    expect(result.ok).toBe(false);
    expect(result.message).toContain('3 empréstimos ativos');
    // A operação termina sempre (finally), mesmo quando a regra falha
    expect(store.state.operation.loading).toBe(false);
  });

  test('exemplares disponíveis diminuem depois de requisitar', async () => {
    await Actions.fetchBookDetails(store.dispatch, book5, 'u1');
    expect(store.state.details.availableCopies).toBe(5);
    await Actions.requestLoan(store.dispatch, book5, 'u2');
    await Actions.fetchBookDetails(store.dispatch, book5, 'u1');
    expect(store.state.details).toMatchObject({ totalCopies: 5, availableCopies: 4, loading: false });
  });

  test('erro de rede', async () => {
    global.fetch = jest.fn(async () => ({ ok: false, status: 500, json: async () => ({}) }));
    const result = await Actions.requestLoan(store.dispatch, book5, 'u1');
    expect(result).toEqual({ ok: false, message: 'Erro 500 no RestDB.' });
    expect(store.state.operation.loading).toBe(false);
  });
});

describe('Os meus empréstimos (UC5, UC6, UC7, UC14)', () => {
  test('devolver passa o empréstimo para o histórico', async () => {
    await Actions.requestLoan(store.dispatch, book5, 'u1');
    await Actions.fetchLoans(store.dispatch, 'u1', 'ATIVO');
    const loan = store.state.loans.data[0];

    const result = await Actions.returnLoan(store.dispatch, loan, 'u1');
    expect(result).toEqual({ ok: true, message: 'Livro devolvido.' });
    expect(store.state.loans.data).toEqual([]);

    await Actions.fetchLoans(store.dispatch, 'u1', 'DEVOLVIDO');
    expect(store.state.loans.data[0]).toMatchObject({ status: 'DEVOLVIDO', returnDate: today() });
  });

  test('só aparecem os empréstimos do próprio utilizador', async () => {
    await Actions.requestLoan(store.dispatch, book5, 'u1');
    await Actions.requestLoan(store.dispatch, book3, 'u2');
    await Actions.fetchLoans(store.dispatch, 'u1', 'ATIVO');
    expect(store.state.loans.data.map((loan) => loan.userId)).toEqual(['u1']);
  });

  test('renovar soma 14 dias à data limite', async () => {
    await Actions.requestLoan(store.dispatch, book5, 'u1');
    const loan = server.db.loans[0];
    const result = await Actions.renewLoan(store.dispatch, loan, 'u1');
    expect(result.ok).toBe(true);
    expect(server.db.loans[0].dueDate).toBe(addDays(loan.dueDate, 14));
  });

  test('um empréstimo em atraso não pode ser renovado', async () => {
    const late = { _id: 'x', dueDate: '2020-01-01', status: 'ATIVO' };
    const result = await Actions.renewLoan(store.dispatch, late, 'u1');
    expect(result).toEqual({ ok: false, message: 'Este empréstimo está em atraso. Tens de devolver o livro.' });
    expect(server.fetchMock).not.toHaveBeenCalled();
  });
});

describe('Favoritos (UC12, UC13)', () => {
  test('adicionar e remover', async () => {
    let result = await Actions.toggleFavorite(store.dispatch, book5, 'u1', null);
    expect(result.message).toBe('Adicionado aos favoritos');
    expect(store.state.details.favorite.googleBookId).toBe(book5.id);

    await Actions.fetchFavorites(store.dispatch, 'u1');
    expect(store.state.favorites.data).toHaveLength(1);

    result = await Actions.toggleFavorite(store.dispatch, book5, 'u1', store.state.details.favorite);
    expect(result.message).toBe('Removido dos favoritos');
    expect(store.state.details.favorite).toBeNull();
    await Actions.fetchFavorites(store.dispatch, 'u1');
    expect(store.state.favorites.data).toEqual([]);
  });

  test('os detalhes sabem se o livro é favorito', async () => {
    await Actions.toggleFavorite(store.dispatch, book5, 'u1', null);
    store = createStore();
    await Actions.fetchBookDetails(store.dispatch, book5, 'u1');
    expect(store.state.details.favorite).not.toBeNull();
    await Actions.fetchBookDetails(store.dispatch, book5, 'u2');
    expect(store.state.details.favorite).toBeNull();
  });

  test('livro completo pedido à Google (os favoritos só têm título, autores e capa)', async () => {
    server.google.books[book5.id] = googleItem(book5.id, 'Livro 5', { pageCount: 321 });
    await Actions.fetchFullBook(store.dispatch, book5.id);
    expect(store.state.details.book.pageCount).toBe(321);
  });
});

describe('Catálogo (UC1, UC3)', () => {
  test('primeira página e scroll infinito sem livros repetidos', async () => {
    server.google.pages['harry|0'] = [googleItem('a', 'A'), googleItem('b', 'B')];
    server.google.pages['harry|20'] = [googleItem('b', 'B'), googleItem('c', 'C')];

    await Actions.fetchBooks(store.dispatch, 'harry');
    expect(store.state.books.data.map((book) => book.id)).toEqual(['a', 'b']);

    await Actions.fetchMoreBooks(store.dispatch, store.state.books);
    expect(store.state.books.data.map((book) => book.id)).toEqual(['a', 'b', 'c']);

    // Página vazia: acabou
    await Actions.fetchMoreBooks(store.dispatch, store.state.books);
    expect(store.state.books.hasMore).toBe(false);
    const calls = server.fetchMock.mock.calls.length;
    await Actions.fetchMoreBooks(store.dispatch, store.state.books);
    expect(server.fetchMock.mock.calls.length).toBe(calls);
  });

  test('se uma página só tem repetidos, pede logo a seguinte', async () => {
    server.google.pages['x|0'] = [googleItem('a', 'A')];
    server.google.pages['x|20'] = [googleItem('a', 'A')];
    server.google.pages['x|40'] = [googleItem('d', 'D')];
    await Actions.fetchBooks(store.dispatch, 'x');
    await Actions.fetchMoreBooks(store.dispatch, store.state.books);
    expect(store.state.books.data.map((book) => book.id)).toEqual(['a', 'd']);
    expect(store.state.books.nextStartIndex).toBe(60);
  });

  test('erro na pesquisa', async () => {
    server.google.fail = true;
    const result = await Actions.fetchBooks(store.dispatch, 'harry');
    expect(result.ok).toBe(false);
    expect(store.state.books.error).toBe('Erro 503 na Google Books.');
    expect(store.state.books.loading).toBe(false);
  });
});

describe('Livro do dia (UC8)', () => {
  test('escolhe o livro do tema e posição do dia', async () => {
    const { subject, position } = getDailyBookChoice(today());
    server.google.pages['subject:' + subject + '|0'] = Array.from({ length: 20 }, (_, i) =>
      googleItem('d' + i, 'Livro ' + i),
    );
    await Actions.fetchDailyBook(store.dispatch);
    expect(store.state.dailyBook.data.id).toBe('d' + position);
  });

  test('sem resultados', async () => {
    await Actions.fetchDailyBook(store.dispatch);
    expect(store.state.dailyBook.error).toBe('Não foi possível encontrar o livro do dia.');
  });
});
