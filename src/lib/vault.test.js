import { describe, expect, it } from "vitest";
import { createVault, encryptVault, passwordStrength, unlockVault, WrongPasswordError } from "./vault";

// Fewer PBKDF2 iterations keep the tests fast; the production default is 600k.
const ITERATIONS = 1_000;
const DATA = { mnemonic: "test test test test test test test test test test test junk", wallets: [{ id: "a" }] };

describe("vault", () => {
  it("round-trips data with the right password", async () => {
    const { vault } = await createVault("correct horse", DATA, ITERATIONS);
    const { data } = await unlockVault("correct horse", vault);
    expect(data).toEqual(DATA);
  });

  it("never stores the plaintext", async () => {
    const { vault } = await createVault("correct horse", DATA, ITERATIONS);
    const serialized = JSON.stringify(vault);
    expect(serialized).not.toContain("test test");
    expect(vault).toMatchObject({ version: 1, kdf: { name: "PBKDF2", hash: "SHA-256", iterations: ITERATIONS } });
  });

  it("rejects a wrong password", async () => {
    const { vault } = await createVault("correct horse", DATA, ITERATIONS);
    await expect(unlockVault("wrong horse", vault)).rejects.toBeInstanceOf(WrongPasswordError);
  });

  it("detects tampering (AES-GCM authentication)", async () => {
    const { vault } = await createVault("correct horse", DATA, ITERATIONS);
    const bytes = Uint8Array.from(atob(vault.ciphertext), (c) => c.charCodeAt(0));
    bytes[0] ^= 1;
    const tampered = { ...vault, ciphertext: btoa(String.fromCharCode(...bytes)) };
    await expect(unlockVault("correct horse", tampered)).rejects.toBeInstanceOf(WrongPasswordError);
  });

  it("uses a fresh IV on every write but keeps the same salt and key", async () => {
    const { vault, session } = await createVault("pw-123456", DATA, ITERATIONS);
    const next = await encryptVault(session, { ...DATA, wallets: [] });
    expect(next.cipher.iv).not.toBe(vault.cipher.iv);
    expect(next.kdf.salt).toBe(vault.kdf.salt);
    expect((await unlockVault("pw-123456", next)).data.wallets).toEqual([]);
  });

  it("rates password strength", () => {
    expect(passwordStrength("abc")).toBe(0);
    expect(passwordStrength("abcdefgh")).toBe(1);
    expect(passwordStrength("Abcdefgh1!xyz")).toBe(4);
  });
});
