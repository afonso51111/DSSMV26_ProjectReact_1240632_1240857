import { searchBooks, getBookById, getDailyBook, PAGE_SIZE } from '../services/GoogleBooksService';
import {
  getLoans,
  createLoan,
  updateLoan,
  getFavorites,
  addFavorite,
  deleteFavorite,
} from '../services/RestDbService';
import * as AuthService from '../services/AuthService';
import { saveUser, loadUser, clearUser } from '../services/SessionStorage';
import {
  LOAN_DAYS,
  MAX_ACTIVE_LOANS,
  STATUS_ACTIVE,
  STATUS_RETURNED,
  getTotalCopies,
  today,
  addDays,
  isBeforeToday,
} from '../services/LibraryRules';

// ======================= Tipos de ação =======================

// Sessão (Firebase)
export const SESSION_RESTORED = 'SESSION_RESTORED';
export const AUTH_STARTED = 'AUTH_STARTED';
export const AUTH_SUCCESS = 'AUTH_SUCCESS';
export const AUTH_FAILURE = 'AUTH_FAILURE';
export const LOGGED_OUT = 'LOGGED_OUT';

// Catálogo (primeira página de uma pesquisa)
export const FETCH_BOOKS_STARTED = 'FETCH_BOOKS_STARTED';
export const FETCH_BOOKS_SUCCESS = 'FETCH_BOOKS_SUCCESS';
export const FETCH_BOOKS_FAILURE = 'FETCH_BOOKS_FAILURE';

// Catálogo (páginas seguintes, scroll infinito)
export const FETCH_MORE_BOOKS_STARTED = 'FETCH_MORE_BOOKS_STARTED';
export const FETCH_MORE_BOOKS_SUCCESS = 'FETCH_MORE_BOOKS_SUCCESS';
export const FETCH_MORE_BOOKS_FAILURE = 'FETCH_MORE_BOOKS_FAILURE';

// Detalhes de um livro (exemplares e favorito)
export const FETCH_DETAILS_STARTED = 'FETCH_DETAILS_STARTED';
export const FETCH_DETAILS_SUCCESS = 'FETCH_DETAILS_SUCCESS';
export const FETCH_DETAILS_FAILURE = 'FETCH_DETAILS_FAILURE';
export const FULL_BOOK_LOADED = 'FULL_BOOK_LOADED';

// Empréstimos
export const FETCH_LOANS_STARTED = 'FETCH_LOANS_STARTED';
export const FETCH_LOANS_SUCCESS = 'FETCH_LOANS_SUCCESS';
export const FETCH_LOANS_FAILURE = 'FETCH_LOANS_FAILURE';

// Favoritos
export const FETCH_FAVORITES_STARTED = 'FETCH_FAVORITES_STARTED';
export const FETCH_FAVORITES_SUCCESS = 'FETCH_FAVORITES_SUCCESS';
export const FETCH_FAVORITES_FAILURE = 'FETCH_FAVORITES_FAILURE';

// Livro do dia
export const FETCH_DAILY_BOOK_STARTED = 'FETCH_DAILY_BOOK_STARTED';
export const FETCH_DAILY_BOOK_SUCCESS = 'FETCH_DAILY_BOOK_SUCCESS';
export const FETCH_DAILY_BOOK_FAILURE = 'FETCH_DAILY_BOOK_FAILURE';

// Operação em curso (requisitar, devolver, renovar, favorito)
export const OPERATION_STARTED = 'OPERATION_STARTED';
export const OPERATION_FINISHED = 'OPERATION_FINISHED';

// Favorito adicionado/removido
export const FAVORITE_CHANGED = 'FAVORITE_CHANGED';

// ======================= Action creators =======================

export const sessionRestored = (user) => ({ type: SESSION_RESTORED, payload: { user: user } });
export const authStarted = () => ({ type: AUTH_STARTED });
export const authSuccess = (user) => ({ type: AUTH_SUCCESS, payload: { user: user } });
export const authFailure = () => ({ type: AUTH_FAILURE });
export const loggedOut = () => ({ type: LOGGED_OUT });

export const fetchBooksStarted = (query) => ({ type: FETCH_BOOKS_STARTED, payload: { query: query } });
export const fetchBooksSuccess = (query, books, nextStartIndex, hasMore) => ({
  type: FETCH_BOOKS_SUCCESS,
  payload: { query: query, books: books, nextStartIndex: nextStartIndex, hasMore: hasMore },
});
export const fetchBooksFailure = (query, error) => ({
  type: FETCH_BOOKS_FAILURE,
  payload: { query: query, error: error },
});

export const fetchMoreBooksStarted = (query) => ({ type: FETCH_MORE_BOOKS_STARTED, payload: { query: query } });
export const fetchMoreBooksSuccess = (query, books, nextStartIndex, hasMore) => ({
  type: FETCH_MORE_BOOKS_SUCCESS,
  payload: { query: query, books: books, nextStartIndex: nextStartIndex, hasMore: hasMore },
});
export const fetchMoreBooksFailure = (query) => ({ type: FETCH_MORE_BOOKS_FAILURE, payload: { query: query } });

export const fetchDetailsStarted = () => ({ type: FETCH_DETAILS_STARTED });
export const fetchDetailsSuccess = (totalCopies, availableCopies, favorite) => ({
  type: FETCH_DETAILS_SUCCESS,
  payload: { totalCopies: totalCopies, availableCopies: availableCopies, favorite: favorite },
});
export const fetchDetailsFailure = (error) => ({ type: FETCH_DETAILS_FAILURE, payload: { error: error } });
export const fullBookLoaded = (book) => ({ type: FULL_BOOK_LOADED, payload: { book: book } });

export const fetchLoansStarted = () => ({ type: FETCH_LOANS_STARTED });
export const fetchLoansSuccess = (loans) => ({ type: FETCH_LOANS_SUCCESS, payload: { loans: loans } });
export const fetchLoansFailure = (error) => ({ type: FETCH_LOANS_FAILURE, payload: { error: error } });

export const fetchFavoritesStarted = () => ({ type: FETCH_FAVORITES_STARTED });
export const fetchFavoritesSuccess = (favorites) => ({
  type: FETCH_FAVORITES_SUCCESS,
  payload: { favorites: favorites },
});
export const fetchFavoritesFailure = (error) => ({ type: FETCH_FAVORITES_FAILURE, payload: { error: error } });

export const fetchDailyBookStarted = () => ({ type: FETCH_DAILY_BOOK_STARTED });
export const fetchDailyBookSuccess = (book) => ({ type: FETCH_DAILY_BOOK_SUCCESS, payload: { book: book } });
export const fetchDailyBookFailure = (error) => ({ type: FETCH_DAILY_BOOK_FAILURE, payload: { error: error } });

export const operationStarted = () => ({ type: OPERATION_STARTED });
export const operationFinished = () => ({ type: OPERATION_FINISHED });

export const favoriteChanged = (favorite) => ({ type: FAVORITE_CHANGED, payload: { favorite: favorite } });

// ======================= Ações assíncronas =======================
// Cada uma faz o pedido à API e avisa o reducer com dispatch.
// As operações devolvem { ok, message } para o ecrã mostrar o resultado.
// O userId é o uid do Firebase do utilizador com sessão iniciada (state.auth.user.uid).

// ---------- Sessão (UC9, UC10, UC11) ----------

// Ao abrir a app: se havia sessão guardada no telemóvel, entra logo
export const restoreSession = async (dispatch) => {
  const user = await loadUser();
  dispatch(sessionRestored(user));
};

// UC10 - Entrar na conta
export const login = async (dispatch, email, password) => {
  dispatch(authStarted());
  try {
    const user = await AuthService.login(email, password);
    await saveUser(user);
    dispatch(authSuccess(user));
    return { ok: true, message: 'Sessão iniciada.' };
  } catch (error) {
    dispatch(authFailure());
    return { ok: false, message: error.message };
  }
};

// UC9 - Criar conta (o Firebase deixa logo a sessão iniciada)
export const register = async (dispatch, name, email, password) => {
  dispatch(authStarted());
  try {
    const user = await AuthService.register(name, email, password);
    await saveUser(user);
    dispatch(authSuccess(user));
    return { ok: true, message: 'Conta criada com sucesso!' };
  } catch (error) {
    dispatch(authFailure());
    return { ok: false, message: error.message };
  }
};

// UC11 - Terminar sessão: apaga a sessão guardada e limpa o estado da app
export const logout = async (dispatch) => {
  await clearUser();
  dispatch(loggedOut());
};

// ---------- Catálogo (Google Books) ----------

// A Google às vezes repete livros entre páginas: fica só com os que ainda não estão na lista
const newBooksOnly = (books, loadedIds) => {
  const result = [];
  books.forEach((book) => {
    if (!loadedIds.has(book.id)) {
      loadedIds.add(book.id);
      result.push(book);
    }
  });
  return result;
};

// UC1 / UC3 - Começa uma pesquisa nova (primeira página)
export const fetchBooks = async (dispatch, query) => {
  dispatch(fetchBooksStarted(query));
  try {
    const page = await searchBooks(query, 0);
    const books = newBooksOnly(page, new Set());
    dispatch(fetchBooksSuccess(query, books, PAGE_SIZE, page.length > 0));
    return { ok: true };
  } catch (error) {
    dispatch(fetchBooksFailure(query, error.message));
    return { ok: false, message: error.message };
  }
};

// Scroll infinito: pede a página seguinte da pesquisa atual
// Recebe o estado do catálogo (state.books) para saber a pesquisa e a próxima posição
const MAX_PAGES_PER_REQUEST = 5;

export const fetchMoreBooks = async (dispatch, books) => {
  if (books.loading || books.loadingMore || !books.hasMore || books.query == null) {
    return { ok: true };
  }
  const query = books.query;
  dispatch(fetchMoreBooksStarted(query));
  try {
    const loadedIds = new Set(books.data.map((book) => book.id));
    let startIndex = books.nextStartIndex;

    // Se uma página só tiver livros repetidos, pede logo a seguinte
    for (let i = 0; i < MAX_PAGES_PER_REQUEST; i++) {
      const page = await searchBooks(query, startIndex);
      // Página vazia: não há mais livros para esta pesquisa
      if (page.length === 0) {
        dispatch(fetchMoreBooksSuccess(query, [], startIndex, false));
        return { ok: true };
      }
      startIndex += PAGE_SIZE;
      const newBooks = newBooksOnly(page, loadedIds);
      if (newBooks.length > 0) {
        dispatch(fetchMoreBooksSuccess(query, newBooks, startIndex, true));
        return { ok: true };
      }
    }
    dispatch(fetchMoreBooksSuccess(query, [], startIndex, false));
    return { ok: true };
  } catch (error) {
    // Deixa de pedir páginas, para não mostrar um erro a cada scroll
    dispatch(fetchMoreBooksFailure(query));
    return { ok: false, message: 'Não foi possível carregar mais livros.' };
  }
};

// ---------- Detalhes de um livro (UC2) ----------

// Exemplares disponíveis = total - empréstimos ativos desse livro
// Os dois pedidos ao RestDB são feitos em paralelo (Promise.all)
export const fetchBookDetails = async (dispatch, book, userId) => {
  dispatch(fetchDetailsStarted());
  try {
    const [activeLoans, favorites] = await Promise.all([
      getLoans({ googleBookId: book.id, status: STATUS_ACTIVE }),
      getFavorites({ userId: userId, googleBookId: book.id }),
    ]);
    const total = getTotalCopies(book.id);
    const available = Math.max(total - activeLoans.length, 0);
    const favorite = favorites.length > 0 ? favorites[0] : null;
    dispatch(fetchDetailsSuccess(total, available, favorite));
  } catch (error) {
    dispatch(fetchDetailsFailure(error.message));
  }
};

// Os favoritos só guardam título, autores e capa: pede o livro completo à Google
// Se falhar não é grave, o ecrã continua a mostrar o que já tem
export const fetchFullBook = async (dispatch, bookId) => {
  try {
    const book = await getBookById(bookId);
    dispatch(fullBookLoaded(book));
  } catch (error) {
    // continua com o título, autores e capa
  }
};

// ---------- Empréstimos ----------

// UC6 / UC7 - Empréstimos do utilizador: ATIVO (atuais) ou DEVOLVIDO (histórico)
export const fetchLoans = async (dispatch, userId, status) => {
  dispatch(fetchLoansStarted());
  try {
    const loans = await getLoans({ userId: userId, status: status });
    dispatch(fetchLoansSuccess(loans));
  } catch (error) {
    dispatch(fetchLoansFailure(error.message));
  }
};

// UC4 - Requisitar:
// 1) vai buscar todos os empréstimos ativos (GET)
// 2) verifica as regras
// 3) cria o empréstimo (POST)
export const requestLoan = async (dispatch, book, userId) => {
  dispatch(operationStarted());
  try {
    const activeLoans = await getLoans({ status: STATUS_ACTIVE });

    const bookLoans = activeLoans.filter((loan) => loan.googleBookId === book.id);
    const userLoans = activeLoans.filter((loan) => loan.userId === userId);

    if (bookLoans.some((loan) => loan.userId === userId)) {
      return { ok: false, message: 'Já tens este livro requisitado.' };
    }
    if (bookLoans.length >= getTotalCopies(book.id)) {
      return { ok: false, message: 'Não há exemplares disponíveis deste livro.' };
    }
    if (userLoans.length >= MAX_ACTIVE_LOANS) {
      return {
        ok: false,
        message: 'Já tens ' + MAX_ACTIVE_LOANS + ' empréstimos ativos. Devolve um livro antes de requisitar outro.',
      };
    }

    const loanDate = today();
    const loan = await createLoan({
      userId: userId,
      googleBookId: book.id,
      title: book.title,
      authors: book.authors,
      coverUrl: book.coverUrl,
      loanDate: loanDate,
      dueDate: addDays(loanDate, LOAN_DAYS),
      status: STATUS_ACTIVE,
    });

    return { ok: true, message: 'Livro requisitado! Devolver até ' + loan.dueDate };
  } catch (error) {
    return { ok: false, message: error.message };
  } finally {
    dispatch(operationFinished());
  }
};

// UC5 - Devolver: o empréstimo não é apagado, passa a DEVOLVIDO e fica no histórico (PATCH)
export const returnLoan = async (dispatch, loan, userId) => {
  dispatch(operationStarted());
  try {
    await updateLoan(loan._id, { status: STATUS_RETURNED, returnDate: today() });
    await fetchLoans(dispatch, userId, STATUS_ACTIVE);
    return { ok: true, message: 'Livro devolvido.' };
  } catch (error) {
    return { ok: false, message: error.message };
  } finally {
    dispatch(operationFinished());
  }
};

// UC14 - Renovar: mais 14 dias a contar da data limite (PATCH)
// Um empréstimo em atraso não pode ser renovado, tem de ser devolvido
export const renewLoan = async (dispatch, loan, userId) => {
  if (isBeforeToday(loan.dueDate)) {
    return { ok: false, message: 'Este empréstimo está em atraso. Tens de devolver o livro.' };
  }
  dispatch(operationStarted());
  try {
    await updateLoan(loan._id, { dueDate: addDays(loan.dueDate, LOAN_DAYS) });
    await fetchLoans(dispatch, userId, STATUS_ACTIVE);
    return { ok: true, message: 'Empréstimo renovado por mais ' + LOAN_DAYS + ' dias.' };
  } catch (error) {
    return { ok: false, message: error.message };
  } finally {
    dispatch(operationFinished());
  }
};

// ---------- Favoritos ----------

// UC13 - Os meus favoritos
export const fetchFavorites = async (dispatch, userId) => {
  dispatch(fetchFavoritesStarted());
  try {
    const favorites = await getFavorites({ userId: userId });
    dispatch(fetchFavoritesSuccess(favorites));
  } catch (error) {
    dispatch(fetchFavoritesFailure(error.message));
  }
};

// UC12 - Se não é favorito, adiciona (POST); se já é, remove (DELETE)
export const toggleFavorite = async (dispatch, book, userId, currentFavorite) => {
  dispatch(operationStarted());
  try {
    if (currentFavorite == null) {
      const favorite = await addFavorite({
        userId: userId,
        googleBookId: book.id,
        title: book.title,
        authors: book.authors,
        coverUrl: book.coverUrl,
      });
      dispatch(favoriteChanged(favorite));
      return { ok: true, message: 'Adicionado aos favoritos' };
    }
    await deleteFavorite(currentFavorite._id);
    dispatch(favoriteChanged(null));
    return { ok: true, message: 'Removido dos favoritos' };
  } catch (error) {
    return { ok: false, message: error.message };
  } finally {
    dispatch(operationFinished());
  }
};

// ---------- Livro do dia (UC8) ----------

export const fetchDailyBook = async (dispatch) => {
  dispatch(fetchDailyBookStarted());
  try {
    const book = await getDailyBook();
    dispatch(fetchDailyBookSuccess(book));
  } catch (error) {
    dispatch(fetchDailyBookFailure(error.message));
  }
};
