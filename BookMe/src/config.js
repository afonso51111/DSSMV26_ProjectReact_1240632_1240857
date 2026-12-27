// Configuração dos serviços externos
// (os mesmos do projeto Android, por isso as duas apps partilham utilizadores, empréstimos e favoritos)

// RestDB: guarda os empréstimos e os favoritos
export const RESTDB_BASE_URL = 'https://projectdroid-8180.restdb.io/rest/';
export const RESTDB_API_KEY = '27eea8b964c30308f397870d44a0591ae91c5';

// Google Books: informação dos livros (a chave vai no parâmetro "key" do URL)
export const GOOGLE_BOOKS_BASE_URL = 'https://www.googleapis.com/books/v1/';
export const GOOGLE_BOOKS_API_KEY = 'AIzaSyBdMs4K1TQSDuNCaquNUZpsbTyzrY6-d0Q';

// Firebase Authentication (API REST): criar conta e entrar
// A chave é a "Web API Key" do projeto Firebase (a mesma do google-services.json do Android)
export const FIREBASE_AUTH_BASE_URL = 'https://identitytoolkit.googleapis.com/v1/';
export const FIREBASE_API_KEY = 'AIzaSyCWl_JVEXsc-lX0uygPq_TXwfwlE4CFPBQ';
