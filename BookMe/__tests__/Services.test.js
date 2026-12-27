import { createFakeServer, googleItem } from './helpers/fakeServer';
import { toBook, toPlainText, searchBooks, getBookById } from '../src/services/GoogleBooksService';
import { getLoans, createLoan, updateLoan, deleteFavorite, addFavorite } from '../src/services/RestDbService';
import * as AuthService from '../src/services/AuthService';

let server;
beforeEach(() => {
  server = createFakeServer();
  global.fetch = server.fetchMock;
});

describe('GoogleBooksService', () => {
  test('converte um resultado da Google num livro da app', () => {
    const book = toBook({
      id: 'abc',
      volumeInfo: {
        title: 'Os Maias',
        authors: ['Eça de Queirós', 'Outro'],
        pageCount: 700,
        description: '<p>Um <b>clássico</b>.</p>',
        imageLinks: { thumbnail: 'http://books.google.com/capa.jpg' },
        industryIdentifiers: [
          { type: 'ISBN_10', identifier: '1234567890' },
          { type: 'ISBN_13', identifier: '9781234567897' },
        ],
      },
    });
    expect(book).toEqual({
      id: 'abc',
      title: 'Os Maias',
      authors: 'Eça de Queirós, Outro',
      isbn: '9781234567897',
      description: 'Um clássico.',
      pageCount: 700,
      coverUrl: 'https://books.google.com/capa.jpg',
    });
  });

  test('sem autores nem título usa textos por omissão', () => {
    const book = toBook({ id: 'x', volumeInfo: {} });
    expect(book.title).toBe('Sem título');
    expect(book.authors).toBe('Autor desconhecido');
    expect(book.isbn).toBeNull();
    expect(book.coverUrl).toBeNull();
  });

  test('a descrição em HTML fica só com o texto', () => {
    expect(toPlainText('A&amp;B<br>linha')).toBe('A&B\nlinha');
    expect(toPlainText(null)).toBeNull();
  });

  test('pede a página certa e envia a chave', async () => {
    server.google.pages['harry|20'] = [googleItem('h1', 'Harry')];
    const books = await searchBooks('harry', 20);
    expect(books.map((book) => book.id)).toEqual(['h1']);
    const url = server.fetchMock.mock.calls[0][0];
    expect(url).toContain('startIndex=20');
    expect(url).toContain('maxResults=20');
    expect(url).toContain('key=');
  });

  test('sem resultados devolve lista vazia', async () => {
    expect(await searchBooks('nada', 0)).toEqual([]);
  });

  test('livro pelo id', async () => {
    server.google.books.abc = googleItem('abc', 'Completo', { pageCount: 10 });
    expect((await getBookById('abc')).pageCount).toBe(10);
    await expect(getBookById('naoexiste')).rejects.toThrow('Erro 404');
  });
});

describe('RestDbService (CRUD)', () => {
  test('POST, GET com filtro, PATCH e DELETE', async () => {
    const loan = await createLoan({ userId: 'u1', status: 'ATIVO' });
    await createLoan({ userId: 'u2', status: 'ATIVO' });
    expect(loan._id).toBeDefined();

    expect(await getLoans({ userId: 'u1' })).toHaveLength(1);
    await updateLoan(loan._id, { status: 'DEVOLVIDO' });
    expect(await getLoans({ status: 'ATIVO' })).toHaveLength(1);

    const favorite = await addFavorite({ userId: 'u1', googleBookId: 'b1' });
    await deleteFavorite(favorite._id);
    expect(server.db.favorites).toHaveLength(0);

    const [, options] = server.fetchMock.mock.calls[0];
    expect(options.headers['x-apikey']).toBeDefined();
  });

  test('um erro do RestDB lança uma exceção', async () => {
    await expect(updateLoan('naoexiste', {})).rejects.toThrow('Erro 404 no RestDB.');
  });
});

describe('AuthService (Firebase)', () => {
  test('criar conta guarda o nome e devolve o uid', async () => {
    const user = await AuthService.register('Ana', 'ana@isep.pt', '123456');
    expect(user.uid).toBeDefined();
    expect(user.name).toBe('Ana');
    expect(server.firebase.users[0].displayName).toBe('Ana');
  });

  test('entrar com a password certa e errada', async () => {
    await AuthService.register('Ana', 'ana@isep.pt', '123456');
    const user = await AuthService.login('ana@isep.pt', '123456');
    expect(user.name).toBe('Ana');
    await expect(AuthService.login('ana@isep.pt', 'errada')).rejects.toThrow('Email ou password incorretos.');
  });

  test('email repetido', async () => {
    await AuthService.register('Ana', 'ana@isep.pt', '123456');
    await expect(AuthService.register('Ana', 'ana@isep.pt', '123456')).rejects.toThrow(
      'Já existe uma conta com este email.',
    );
  });

  test('erros do Firebase traduzidos (como no Android)', async () => {
    server.firebase.fail = 'WEAK_PASSWORD : Password should be at least 6 characters';
    await expect(AuthService.register('Ana', 'a@b.pt', '1')).rejects.toThrow(
      'A password tem de ter pelo menos 6 caracteres.',
    );
    expect(AuthService.translateError('EMAIL_NOT_FOUND')).toBe('Email ou password incorretos.');
  });

  test('sem internet', async () => {
    global.fetch = jest.fn(async () => {
      throw new TypeError('Network request failed');
    });
    await expect(AuthService.login('a@b.pt', '123456')).rejects.toThrow('Sem ligação à internet.');
  });
});
