import { RESTDB_BASE_URL, RESTDB_API_KEY } from '../config';

// Pedido ao RestDB (a chave vai no header x-apikey)
const request = async (path, method = 'GET', body = null) => {
  const options = {
    method: method,
    headers: {
      'Content-Type': 'application/json',
      'x-apikey': RESTDB_API_KEY,
    },
  };
  if (body) {
    options.body = JSON.stringify(body);
  }

  const response = await fetch(RESTDB_BASE_URL + path, options);
  if (!response.ok) {
    throw new Error('Erro ' + response.status + ' no RestDB.');
  }
  return response.json();
};

// Filtro do RestDB: ?q={"campo":"valor"}
const filter = (fields) => '?q=' + encodeURIComponent(JSON.stringify(fields));

// ---------- Empréstimos (coleção loans) ----------

// Read: GET
export const getLoans = (fields) => request('loans' + filter(fields));

// Create: POST
export const createLoan = (loan) => request('loans', 'POST', loan);

// Update: PATCH (só os campos que mudam)
export const updateLoan = (id, changes) => request('loans/' + id, 'PATCH', changes);

// ---------- Favoritos (coleção favorites) ----------

// Read: GET
export const getFavorites = (fields) => request('favorites' + filter(fields));

// Create: POST
export const addFavorite = (favorite) => request('favorites', 'POST', favorite);

// Delete: DELETE
export const deleteFavorite = (id) => request('favorites/' + id, 'DELETE');
