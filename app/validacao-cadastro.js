export const passwordGuidance = 'Use de 8 a 128 caracteres, com uma letra maiúscula e um caractere especial.';

export function signupFieldError(field, value) {
  switch (field) {
    case 'nome':
      return value.trim() ? '' : 'Informe seu nome.';
    case 'telefone':
      return value.trim() ? '' : 'Informe seu telefone.';
    case 'email': {
      const email = value.trim();
      return email.length <= 254 && /^[^\s@]+@[^\s@]+\.[^\s@]+$/u.test(email)
        ? '' : 'Informe um e-mail válido.';
    }
    case 'senha':
      return value.length >= 8 && value.length <= 128 && /\p{Uppercase}/u.test(value)
        && /[^\p{L}\p{Nd}\p{White_Space}\p{Cc}]/u.test(value) ? '' : passwordGuidance;
    default:
      return '';
  }
}
