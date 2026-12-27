import { validateLogin, validateSignup, isValidEmail } from '../src/utils/Validation';

describe('Validação dos formulários', () => {
  test('email válido e inválido', () => {
    expect(isValidEmail('ana@isep.ipp.pt')).toBe(true);
    expect(isValidEmail('ana@isep')).toBe(false);
    expect(isValidEmail('ana.isep.pt')).toBe(false);
  });

  test('entrar: campos obrigatórios', () => {
    expect(validateLogin('', 'x')).toEqual({ email: 'Escreve o teu email' });
    expect(validateLogin('ana', 'x')).toEqual({ email: 'Email inválido' });
    expect(validateLogin('ana@isep.pt', '')).toEqual({ password: 'Escreve a tua password' });
    expect(validateLogin('ana@isep.pt', 'segredo')).toEqual({});
  });

  test('criar conta: nome, email, password com 6 caracteres e confirmação', () => {
    expect(validateSignup('', 'ana@isep.pt', '123456', '123456')).toEqual({ name: 'Escreve o teu nome' });
    expect(validateSignup('Ana', 'ana', '123456', '123456')).toEqual({ email: 'Email inválido' });
    expect(validateSignup('Ana', 'ana@isep.pt', '12345', '12345').password).toContain('6 caracteres');
    expect(validateSignup('Ana', 'ana@isep.pt', '123456', '654321')).toEqual({
      confirmPassword: 'As passwords não coincidem',
    });
    expect(validateSignup('Ana', 'ana@isep.pt', '123456', '123456')).toEqual({});
  });
});
