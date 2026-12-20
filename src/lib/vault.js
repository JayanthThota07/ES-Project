/**
 * Password-encrypted storage for the recovery phrase and wallets.
 *
 * - Key derivation: PBKDF2-HMAC-SHA256 with a random 16-byte salt (OWASP 2023: 600k iterations).
 * - Encryption: AES-256-GCM with a random 12-byte IV per write (authenticated, so a wrong
 *   password or tampered data fails to decrypt instead of returning garbage).
 * - The derived CryptoKey is non-extractable and only ever lives in memory.
 *
 * Everything uses the browser's built-in Web Crypto API: no extra dependencies.
 */

export const VAULT_VERSION = 1;
export const DEFAULT_ITERATIONS = 600_000;

const encoder = new TextEncoder();
const decoder = new TextDecoder();

const toBase64 = (bytes) => btoa(String.fromCharCode(...new Uint8Array(bytes)));
const fromBase64 = (b64) => Uint8Array.from(atob(b64), (c) => c.charCodeAt(0));

export class WrongPasswordError extends Error {
  constructor() {
    super("Incorrect password");
    this.name = "WrongPasswordError";
  }
}

export async function deriveKey(password, salt, iterations = DEFAULT_ITERATIONS) {
  const material = await crypto.subtle.importKey("raw", encoder.encode(password), "PBKDF2", false, [
    "deriveKey",
  ]);
  return crypto.subtle.deriveKey(
    { name: "PBKDF2", hash: "SHA-256", salt, iterations },
    material,
    { name: "AES-GCM", length: 256 },
    false,
    ["encrypt", "decrypt"]
  );
}

/** Encrypt `data` (any JSON value) with an already-derived `session` ({ key, salt, iterations }). */
export async function encryptVault(session, data) {
  const iv = crypto.getRandomValues(new Uint8Array(12));
  const ciphertext = await crypto.subtle.encrypt(
    { name: "AES-GCM", iv },
    session.key,
    encoder.encode(JSON.stringify(data))
  );
  return {
    version: VAULT_VERSION,
    kdf: { name: "PBKDF2", hash: "SHA-256", iterations: session.iterations, salt: toBase64(session.salt) },
    cipher: { name: "AES-GCM", iv: toBase64(iv) },
    ciphertext: toBase64(ciphertext),
  };
}

/** Create a new vault protected by `password`. Returns the vault and an in-memory session. */
export async function createVault(password, data, iterations = DEFAULT_ITERATIONS) {
  const salt = crypto.getRandomValues(new Uint8Array(16));
  const session = { key: await deriveKey(password, salt, iterations), salt, iterations };
  return { vault: await encryptVault(session, data), session };
}

/** Decrypt a vault. Throws WrongPasswordError if the password is wrong or the data was altered. */
export async function unlockVault(password, vault) {
  if (vault?.version !== VAULT_VERSION) throw new Error("Unsupported vault format");
  const salt = fromBase64(vault.kdf.salt);
  const session = { key: await deriveKey(password, salt, vault.kdf.iterations), salt, iterations: vault.kdf.iterations };

  let plaintext;
  try {
    plaintext = await crypto.subtle.decrypt(
      { name: "AES-GCM", iv: fromBase64(vault.cipher.iv) },
      session.key,
      fromBase64(vault.ciphertext)
    );
  } catch {
    throw new WrongPasswordError();
  }
  return { data: JSON.parse(decoder.decode(plaintext)), session };
}

/** Rough password strength (0–4) used for UI feedback only. */
export function passwordStrength(password) {
  let score = 0;
  if (password.length >= 8) score++;
  if (password.length >= 12) score++;
  if (/[a-z]/.test(password) && /[A-Z]/.test(password)) score++;
  if (/\d/.test(password) && /[^A-Za-z0-9]/.test(password)) score++;
  return score;
}
