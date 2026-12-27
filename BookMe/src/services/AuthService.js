import { FIREBASE_AUTH_BASE_URL, FIREBASE_API_KEY } from '../config';

// Firebase Authentication através da API REST (Identity Toolkit)
// Criar conta: accounts:signUp | Entrar: accounts:signInWithPassword | Guardar o nome: accounts:update
// O "localId" devolvido é o uid do utilizador: é ele que liga os empréstimos e favoritos (RestDB) à conta.

// Erros do Firebase -> mensagens para o utilizador (as mesmas da app Android)
export const translateError = (code) => {
  switch (code) {
    case 'WEAK_PASSWORD':
      return 'A password tem de ter pelo menos 6 caracteres.';
    case 'EMAIL_EXISTS':
      return 'Já existe uma conta com este email.';
    case 'INVALID_LOGIN_CREDENTIALS':
    case 'INVALID_PASSWORD':
    case 'EMAIL_NOT_FOUND':
    case 'USER_DISABLED':
      return 'Email ou password incorretos.';
    case 'INVALID_EMAIL':
      return 'Email inválido.';
    case 'TOO_MANY_ATTEMPTS_TRY_LATER':
      return 'Demasiadas tentativas. Tenta mais tarde.';
    default:
      return 'Erro: ' + code;
  }
};

// Pedido POST ao Firebase (a chave vai no parâmetro "key" do URL)
const post = async (endpoint, body) => {
  let response;
  try {
    response = await fetch(FIREBASE_AUTH_BASE_URL + endpoint + '?key=' + FIREBASE_API_KEY, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(body),
    });
  } catch (error) {
    // O fetch só falha assim quando não há ligação
    throw new Error('Sem ligação à internet.');
  }

  const json = await response.json().catch(() => ({}));
  if (!response.ok) {
    // Ex.: "WEAK_PASSWORD : Password should be at least 6 characters" -> "WEAK_PASSWORD"
    const message = json.error && json.error.message ? json.error.message : String(response.status);
    throw new Error(translateError(message.split(' ')[0]));
  }
  return json;
};

// Resposta do Firebase -> utilizador da app
// Se a conta não tiver nome guardado, mostra o email (como no Android)
const toUser = (json, name) => ({
  uid: json.localId,
  email: json.email,
  name: name || json.displayName || json.email,
});

// UC10 - Entrar na conta
export const login = async (email, password) => {
  const json = await post('accounts:signInWithPassword', {
    email: email,
    password: password,
    returnSecureToken: true,
  });
  return toUser(json);
};

// UC9 - Criar conta (depois de criada, a sessão fica logo iniciada)
export const register = async (name, email, password) => {
  const json = await post('accounts:signUp', {
    email: email,
    password: password,
    returnSecureToken: true,
  });

  // Guarda o nome na conta. Se falhar, não é grave: a conta já foi criada
  try {
    await post('accounts:update', { idToken: json.idToken, displayName: name, returnSecureToken: false });
  } catch (error) {
    // continua sem nome
  }
  return toUser(json, name);
};
