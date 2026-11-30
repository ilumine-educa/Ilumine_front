// Política de senha usada no cadastro e na redefinição.
// O login não aplica esta política (contas antigas continuam entrando), apenas
// valida o tamanho máximo para evitar abuso.

export const PASSWORD_MIN_LENGTH = 12;
export const PASSWORD_MAX_LENGTH = 128;

export const passwordHint =
  "Use de 12 a 128 caracteres, combinando letras maiúsculas e minúsculas, números ou símbolos.";

const commonPasswords = new Set([
  "123456789012",
  "1234567890123",
  "abcdefghijkl",
  "ilumine12345",
  "ilumine123456",
  "password1234",
  "qwertyuiop12",
  "senha1234567",
  "senha12345678",
  "troqueestasenha",
]);

type PasswordContext = {
  email?: string;
  name?: string;
};

/**
 * Retorna uma mensagem de erro ou null quando a senha é aceitável.
 */
export function passwordProblem(password: unknown, context: PasswordContext = {}): string | null {
  if (typeof password !== "string") return "Informe uma senha.";
  if (password.length < PASSWORD_MIN_LENGTH || password.length > PASSWORD_MAX_LENGTH) {
    return `A senha deve ter de ${PASSWORD_MIN_LENGTH} a ${PASSWORD_MAX_LENGTH} caracteres.`;
  }
  if (!password.trim()) return "A senha não pode ser composta apenas por espaços.";
  if (/(.)\1{3,}/.test(password)) return "Evite repetir o mesmo caractere várias vezes seguidas.";

  const classes = [/[a-z]/, /[A-Z]/, /\d/, /[^A-Za-z0-9]/].filter((pattern) => pattern.test(password)).length;
  if (classes < 3) {
    return "Combine pelo menos três tipos de caracteres: minúsculas, maiúsculas, números e símbolos.";
  }

  const normalized = password.toLowerCase();
  if (commonPasswords.has(normalized)) return "Escolha uma senha menos previsível.";

  const emailLocalPart = context.email?.split("@")[0]?.toLowerCase();
  if (emailLocalPart && emailLocalPart.length >= 4 && normalized.includes(emailLocalPart)) {
    return "A senha não deve conter o seu e-mail.";
  }

  // Verifica cada parte do nome (nome e sobrenomes), não só a string completa.
  const nameParts = context.name
    ?.trim()
    .toLowerCase()
    .split(/\s+/)
    .filter((part) => part.length >= 4);
  if (nameParts?.some((part) => normalized.includes(part))) {
    return "A senha não deve conter o seu nome.";
  }

  return null;
}
