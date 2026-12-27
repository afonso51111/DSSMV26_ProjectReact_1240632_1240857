import { NativeModules } from 'react-native';

// Guarda o utilizador com sessão iniciada no telemóvel, para não ter de entrar sempre que abre a app
// Usa o módulo nativo SessionStorage (SharedPreferences do Android, ver android/.../SessionStorageModule.kt)
// Se o módulo não existir (ex.: iOS), a sessão fica só em memória enquanto a app está aberta
const KEY = 'user';
const nativeStorage = NativeModules.SessionStorage;
let memory = null;

export const saveUser = async (user) => {
  const text = JSON.stringify(user);
  memory = text;
  if (nativeStorage) {
    await nativeStorage.setItem(KEY, text);
  }
};

// null se não houver sessão guardada
export const loadUser = async () => {
  try {
    const text = nativeStorage ? await nativeStorage.getItem(KEY) : memory;
    return text ? JSON.parse(text) : null;
  } catch (error) {
    return null;
  }
};

export const clearUser = async () => {
  memory = null;
  if (nativeStorage) {
    await nativeStorage.removeItem(KEY);
  }
};
