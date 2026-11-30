// Validações puras compartilhadas entre Server Actions e componentes client.
// Não importe "server-only" aqui: o arquivo também pode ser usado para dicas de UI.

export const EMAIL_MAX_LENGTH = 254;
export const NAME_MAX_LENGTH = 100;
export const TEXT_MAX_LENGTH = 500;

const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;

/**
 * Normaliza e valida um e-mail. Retorna null quando inválido.
 * O lowercase evita contas duplicadas por diferença de caixa.
 */
export function normalizeEmail(value: unknown): string | null {
  if (typeof value !== "string") return null;
  const email = value.trim().toLowerCase();
  if (!email || email.length > EMAIL_MAX_LENGTH) return null;
  if (!EMAIL_PATTERN.test(email)) return null;
  if (email.includes("..") || email.startsWith(".") || email.includes("@.")) return null;
  return email;
}

/**
 * Remove caracteres de controle e normaliza espaços em textos livres.
 * Retorna null quando o valor não é string ou ultrapassa o limite.
 */
export function cleanText(value: unknown, maxLength = NAME_MAX_LENGTH): string | null {
  if (typeof value !== "string") return null;
  const text = value
    .replace(/[\u0000-\u001F\u007F]/g, " ")
    .replace(/\s+/g, " ")
    .trim();
  if (text.length > maxLength) return null;
  return text;
}

export function isNumericId(value: unknown): value is string {
  return typeof value === "string" && /^\d{1,20}$/.test(value);
}
