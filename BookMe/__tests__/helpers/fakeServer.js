/* eslint-env jest */
// Servidor falso para os testes: substitui o fetch e responde como o RestDB, a Google Books e o Firebase
// Assim os testes não precisam de internet e controlamos as respostas.

export const createFakeServer = () => {
  const db = { loans: [], favorites: [] };
  const google = { pages: {}, books: {}, fail: false };
  const firebase = { users: [], fail: null };
  let nextId = 1;

  const json = (status, body) => ({
    ok: status >= 200 && status < 300,
    status: status,
    json: async () => body,
  });

  const matches = (item, filter) => Object.keys(filter).every((key) => item[key] === filter[key]);

  const restDb = (url, options) => {
    const method = options.method || 'GET';
    const path = url.split('/rest/')[1];
    const [collectionAndId, queryString] = path.split('?');
    const [collection, id] = collectionAndId.split('/');
    const items = db[collection];

    if (method === 'GET') {
      const filter = queryString ? JSON.parse(decodeURIComponent(queryString.slice(2))) : {};
      return json(200, items.filter((item) => matches(item, filter)));
    }
    if (method === 'POST') {
      const item = { ...JSON.parse(options.body), _id: 'id' + nextId++ };
      items.push(item);
      return json(201, item);
    }
    const index = items.findIndex((item) => item._id === id);
    if (index < 0) {
      return json(404, {});
    }
    if (method === 'PATCH') {
      items[index] = { ...items[index], ...JSON.parse(options.body) };
      return json(200, items[index]);
    }
    if (method === 'DELETE') {
      items.splice(index, 1);
      return json(200, {});
    }
    return json(400, {});
  };

  const googleBooks = (url) => {
    if (google.fail) {
      return json(503, {});
    }
    const params = new URL(url).searchParams;
    const volume = url.match(/volumes\/([^?]+)/);
    if (volume) {
      const book = google.books[decodeURIComponent(volume[1])];
      return book ? json(200, book) : json(404, {});
    }
    const key = params.get('q') + '|' + params.get('startIndex');
    const items = google.pages[key];
    return json(200, items ? { items: items } : {});
  };

  const firebaseAuth = (url, options) => {
    if (firebase.fail) {
      return json(400, { error: { message: firebase.fail } });
    }
    const body = JSON.parse(options.body);
    if (url.includes('accounts:signUp')) {
      if (firebase.users.some((user) => user.email === body.email)) {
        return json(400, { error: { message: 'EMAIL_EXISTS' } });
      }
      const user = { localId: 'uid' + nextId++, email: body.email, password: body.password, idToken: 'token' };
      firebase.users.push(user);
      return json(200, user);
    }
    if (url.includes('accounts:update')) {
      const user = firebase.users.find((u) => u.idToken === body.idToken);
      user.displayName = body.displayName;
      return json(200, user);
    }
    const user = firebase.users.find((u) => u.email === body.email && u.password === body.password);
    return user ? json(200, user) : json(400, { error: { message: 'INVALID_LOGIN_CREDENTIALS' } });
  };

  const fetchMock = jest.fn(async (url, options = {}) => {
    if (url.includes('restdb.io')) {
      return restDb(url, options);
    }
    if (url.includes('googleapis.com/books')) {
      return googleBooks(url);
    }
    if (url.includes('identitytoolkit')) {
      return firebaseAuth(url, options);
    }
    throw new TypeError('Network request failed');
  });

  return { db, google, firebase, fetchMock };
};

// Item no formato da resposta da Google Books
export const googleItem = (id, title, extra = {}) => ({
  id: id,
  volumeInfo: { title: title, authors: ['Autor ' + id], ...extra },
});
