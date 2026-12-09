import { searchBooks } from '../services/GoogleBooksService';
import {
  getLoans,
  createLoan,
  updateLoan,
  getFavorites,
  addFavorite,
  deleteFavorite,
} from '../services/RestDbService';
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
import { CURRENT_USER_ID } from '../config';

// ======================= Tipos de ação =======================

// Catálogo
export const FETCH_BOOKS_STARTED = 'FETCH_BOOKS_STARTED';
export const FETCH_BOOKS_SUCCESS = 'FETCH_BOOKS_SUCCESS';
export const FETCH_BOOKS_FAILURE = 'FETCH_BOOKS_FAILURE';

// Detalhes de um livro (exemplares e favorito)
export const FETCH_DETAILS_STARTED = 'FETCH_DETAILS_STARTED';
export const FETCH_DETAILS_SUCCESS = 'FETCH_DETAILS_SUCCESS';
export const FETCH_DETAILS_FAILURE = 'FETCH_DETAILS_FAILURE';

// Empréstimos do utilizador
export const FETCH_LOANS_STARTED = 'FETCH_LOANS_STARTED';
export const FETCH_LOANS_SUCCESS = 'FETCH_LOANS_SUCCESS';
export const FETCH_LOANS_FAILURE = 'FETCH_LOANS_FAILURE';

// Favoritos do utilizador
export const FETCH_FAVORITES_STARTED = 'FETCH_FAVORITES_STARTED';
export const FETCH_FAVORITES_SUCCESS = 'FETCH_FAVORITES_SUCCESS';
export const FETCH_FAVORITES_FAILURE = 'FETCH_FAVORITES_FAILURE';

// Operações que alteram dados (requisitar, devolver, renovar, favorito)
export const OPERATION_STARTED = 'OPERATION_STARTED';
export const OPERATION_FINISHED = 'OPERATION_FINISHED';

// O livro dos detalhes passou a ser (ou deixou de ser) favorito
export const FAVORITE_CHANGED = 'FAVORITE_CHANGED';

// ======================= Criadores de ações =======================

export const fetchBooksStarted = () => ({ type: FETCH_BOOKS_STARTED });
export const fetchBooksSuccess = (books) => ({ type: FETCH_BOOKS_SUCCESS, payload: { books: books } });
export const fetchBooksFailure = (error) => ({ type: FETCH_BOOKS_FAILURE, payload: { error: error } });

export const fetchDetailsStarted = () => ({ type: FETCH_DETAILS_STARTED });
export const fetchDetailsSuccess = (totalCopies, availableCopies, favorite) => ({
  type: FETCH_DETAILS_SUCCESS,
  payload: { totalCopies: totalCopies, availableCopies: availableCopies, favorite: favorite },
});
export const fetchDetailsFailure = (error) => ({ type: FETCH_DETAILS_FAILURE, payload: { error: error } });

export const fetchLoansStarted = () => ({ type: FETCH_LOANS_STARTED });
export const fetchLoansSuccess = (loans) => ({ type: FETCH_LOANS_SUCCESS, payload: { loans: loans } });
export const fetchLoansFailure = (error) => ({ type: FETCH_LOANS_FAILURE, payload: { error: error } });

export const fetchFavoritesStarted = () => ({ type: FETCH_FAVORITES_STARTED });
export const fetchFavoritesSuccess = (favorites) => ({
  type: FETCH_FAVORITES_SUCCESS,
  payload: { favorites: favorites },
});
export const fetchFavoritesFailure = (error) => ({ type: FETCH_FAVORITES_FAILURE, payload: { error: error } });

export const operationStarted = () => ({ type: OPERATION_STARTED });
export const operationFinished = () => ({ type: OPERATION_FINISHED });

export const favoriteChanged = (favorite) => ({ type: FAVORITE_CHANGED, payload: { favorite: favorite } });

// ======================= Ações assíncronas =======================
// Cada uma faz o pedido à API e avisa o reducer com dispatch.
// As operações devolvem { ok, message } para o ecrã mostrar o resultado.

// ---------- Catálogo (Google Books) ----------

export const fetchBooks = async (dispatch, query) => {
  dispatch(fetchBooksStarted());
  try {
    const books = await searchBooks(query);
    dispatch(fetchBooksSuccess(books));
  } catch (error) {
    dispatch(fetchBooksFailure(error.message));
  }
};

// ---------- Detalhes de um livro ----------

// Exemplares disponíveis = total - empréstimos ativos desse livro
// Os dois pedidos ao RestDB são feitos em paralelo (Promise.all)
export const fetchBookDetails = async (dispatch, book) => {
  dispatch(fetchDetailsStarted());
  try {
    const [activeLoans, favorites] = await Promise.all([
      getLoans({ googleBookId: book.id, status: STATUS_ACTIVE }),
      getFavorites({ userId: CURRENT_USER_ID, googleBookId: book.id }),
    ]);
    const total = getTotalCopies(book.id);
    const available = Math.max(total - activeLoans.length, 0);
    const favorite = favorites.length > 0 ? favorites[0] : null;
    dispatch(fetchDetailsSuccess(total, available, favorite));
  } catch (error) {
    dispatch(fetchDetailsFailure(error.message));
  }
};

// ---------- Empréstimos ----------

// Empréstimos do utilizador: ATIVO (atuais) ou DEVOLVIDO (histórico)
export const fetchLoans = async (dispatch, status) => {
  dispatch(fetchLoansStarted());
  try {
    const loans = await getLoans({ userId: CURRENT_USER_ID, status: status });
    dispatch(fetchLoansSuccess(loans));
  } catch (error) {
    dispatch(fetchLoansFailure(error.message));
  }
};

// Requisitar (UC4):
// 1) vai buscar todos os empréstimos ativos (GET)
// 2) verifica as regras
// 3) cria o empréstimo (POST)
export const requestLoan = async (dispatch, book) => {
  dispatch(operationStarted());
  try {
    const activeLoans = await getLoans({ status: STATUS_ACTIVE });

    const bookLoans = activeLoans.filter((loan) => loan.googleBookId === book.id);
    const userLoans = activeLoans.filter((loan) => loan.userId === CURRENT_USER_ID);

    if (bookLoans.some((loan) => loan.userId === CURRENT_USER_ID)) {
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
      userId: CURRENT_USER_ID,
      googleBookId: book.id,
      title: book.title,
      authors: book.authors,
      coverUrl: book.coverUrl,
      loanDate: loanDate,
      dueDate: addDays(loanDate, LOAN_DAYS),
      status: STATUS_ACTIVE,
    });

    // Os exemplares disponíveis mudaram
    await fetchBookDetails(dispatch, book);
    return { ok: true, message: 'Devolver até ' + loan.dueDate + '.' };
  } catch (error) {
    return { ok: false, message: error.message };
  } finally {
    dispatch(operationFinished());
  }
};

// Devolver (UC5): o empréstimo não é apagado, passa a DEVOLVIDO (PATCH)
export const returnLoan = async (dispatch, loan) => {
  dispatch(operationStarted());
  try {
    await updateLoan(loan._id, { status: STATUS_RETURNED, returnDate: today() });
    await fetchLoans(dispatch, STATUS_ACTIVE);
    return { ok: true, message: 'Livro devolvido.' };
  } catch (error) {
    return { ok: false, message: error.message };
  } finally {
    dispatch(operationFinished());
  }
};

// Renovar (UC14): mais 14 dias a contar da data limite (PATCH)
// Um empréstimo em atraso não pode ser renovado
export const renewLoan = async (dispatch, loan) => {
  if (isBeforeToday(loan.dueDate)) {
    return { ok: false, message: 'Este empréstimo está em atraso. Tens de devolver o livro.' };
  }
  dispatch(operationStarted());
  try {
    await updateLoan(loan._id, { dueDate: addDays(loan.dueDate, LOAN_DAYS) });
    await fetchLoans(dispatch, STATUS_ACTIVE);
    return { ok: true, message: 'Empréstimo renovado por mais ' + LOAN_DAYS + ' dias.' };
  } catch (error) {
    return { ok: false, message: error.message };
  } finally {
    dispatch(operationFinished());
  }
};

// ---------- Favoritos ----------

export const fetchFavorites = async (dispatch) => {
  dispatch(fetchFavoritesStarted());
  try {
    const favorites = await getFavorites({ userId: CURRENT_USER_ID });
    dispatch(fetchFavoritesSuccess(favorites));
  } catch (error) {
    dispatch(fetchFavoritesFailure(error.message));
  }
};

// Se não é favorito, adiciona (POST); se já é, remove (DELETE)
export const toggleFavorite = async (dispatch, book, currentFavorite) => {
  dispatch(operationStarted());
  try {
    if (currentFavorite == null) {
      const favorite = await addFavorite({
        userId: CURRENT_USER_ID,
        googleBookId: book.id,
        title: book.title,
        authors: book.authors,
        coverUrl: book.coverUrl,
      });
      dispatch(favoriteChanged(favorite));
      return { ok: true, message: 'Adicionado aos favoritos.' };
    }
    await deleteFavorite(currentFavorite._id);
    dispatch(favoriteChanged(null));
    return { ok: true, message: 'Removido dos favoritos.' };
  } catch (error) {
    return { ok: false, message: error.message };
  } finally {
    dispatch(operationFinished());
  }
};
