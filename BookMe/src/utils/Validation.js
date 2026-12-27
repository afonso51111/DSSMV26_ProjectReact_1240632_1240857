// Validação dos formulários de entrar (UC10) e criar conta (UC9), antes de falar com o Firebase
// Devolvem um objeto com o erro de cada campo; vazio ({}) se estiver tudo bem

export const MIN_PASSWORD_LENGTH = 6;

const EMAIL_PATTERN = /^[A-Za-z0-9._%+-]+@[A-Za-z0-9.-]+\.[A-Za-z]{2,}$/;

export const isValidEmail = (email) => EMAIL_PATTERN.test(email);

export const validateLogin = (email, password) => {
  if (email.length === 0) {
    return { email: 'Escreve o teu email' };
  }
  if (!isValidEmail(email)) {
    return { email: 'Email inválido' };
  }
  if (password.length === 0) {
    return { password: 'Escreve a tua password' };
  }
  return {};
};

export const validateSignup = (name, email, password, confirmPassword) => {
  if (name.length === 0) {
    return { name: 'Escreve o teu nome' };
  }
  if (email.length === 0) {
    return { email: 'Escreve o teu email' };
  }
  if (!isValidEmail(email)) {
    return { email: 'Email inválido' };
  }
  if (password.length < MIN_PASSWORD_LENGTH) {
    return { password: 'A password tem de ter pelo menos ' + MIN_PASSWORD_LENGTH + ' caracteres' };
  }
  if (password !== confirmPassword) {
    return { confirmPassword: 'As passwords não coincidem' };
  }
  return {};
};
