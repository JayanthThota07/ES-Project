import { useCallback, useEffect, useRef, useState } from "react";
import { createVault, encryptVault, unlockVault } from "./vault";

export const VAULT_KEY = "es-wallet:vault";
// Plain-text storage used before the vault existed. Migrated on first password setup, then deleted.
const LEGACY_MNEMONIC_KEY = "es-wallet:mnemonic";
const LEGACY_WALLETS_KEY = "es-wallet:wallets";
const LEGACY_KEYS = [LEGACY_MNEMONIC_KEY, LEGACY_WALLETS_KEY, "wallets"];

const readJSON = (key) => {
  try {
    const raw = localStorage.getItem(key);
    return raw === null ? null : JSON.parse(raw);
  } catch {
    return null;
  }
};

const removeLegacy = () => LEGACY_KEYS.forEach((key) => localStorage.removeItem(key));

const readLegacy = () => {
  const mnemonic = readJSON(LEGACY_MNEMONIC_KEY);
  if (typeof mnemonic !== "string") return null;
  const wallets = readJSON(LEGACY_WALLETS_KEY);
  return { mnemonic, wallets: Array.isArray(wallets) ? wallets : [] };
};

/**
 * Holds the recovery phrase and wallets in memory while unlocked, and keeps an AES-GCM
 * encrypted copy in localStorage. `status` is "empty" (no vault yet), "locked" or "unlocked".
 */
export default function useVault({ autoLockMs = 15 * 60 * 1000 } = {}) {
  const [vault, setVault] = useState(() => readJSON(VAULT_KEY));
  const [data, setData] = useState(null); // { mnemonic, wallets } while unlocked
  const [legacy] = useState(() => (readJSON(VAULT_KEY) ? null : readLegacy()));
  const sessionRef = useRef(null);
  const writes = useRef(Promise.resolve());

  const status = data ? "unlocked" : vault ? "locked" : "empty";

  // Once a vault exists, any plain-text leftovers are stale.
  useEffect(() => {
    if (vault) removeLegacy();
  }, [vault]);

  const persist = (session, next) => {
    // Serialize writes so a slower encryption can never overwrite a newer state.
    writes.current = writes.current
      .then(async () => {
        const encrypted = await encryptVault(session, next);
        if (sessionRef.current !== session) return; // locked or reset meanwhile
        localStorage.setItem(VAULT_KEY, JSON.stringify(encrypted));
        setVault(encrypted);
      })
      .catch((err) => console.error("Failed to save vault", err));
    return writes.current;
  };

  const create = async (password, mnemonic) => {
    const initial = {
      mnemonic,
      wallets: legacy && legacy.mnemonic === mnemonic ? legacy.wallets : [],
    };
    const { vault: encrypted, session } = await createVault(password, initial);
    localStorage.setItem(VAULT_KEY, JSON.stringify(encrypted));
    removeLegacy();
    sessionRef.current = session;
    setVault(encrypted);
    setData(initial);
  };

  const unlock = async (password) => {
    const { data: decrypted, session } = await unlockVault(password, vault);
    sessionRef.current = session;
    setData(decrypted);
  };

  const lock = useCallback(() => {
    sessionRef.current = null;
    setData(null);
  }, []);

  const forget = () => {
    sessionRef.current = null;
    localStorage.removeItem(VAULT_KEY);
    removeLegacy();
    setVault(null);
    setData(null);
  };

  const setWallets = (wallets) => {
    if (!data || !sessionRef.current) return;
    const next = { ...data, wallets };
    setData(next);
    persist(sessionRef.current, next);
  };

  // Auto-lock after a period without any interaction.
  const unlocked = status === "unlocked";
  useEffect(() => {
    if (!unlocked || !autoLockMs) return;
    let timer;
    const reset = () => {
      clearTimeout(timer);
      timer = setTimeout(lock, autoLockMs);
    };
    const events = ["pointerdown", "keydown", "scroll"];
    events.forEach((e) => window.addEventListener(e, reset, { passive: true }));
    reset();
    return () => {
      clearTimeout(timer);
      events.forEach((e) => window.removeEventListener(e, reset));
    };
  }, [unlocked, autoLockMs, lock]);

  return {
    status,
    mnemonic: data?.mnemonic ?? null,
    wallets: data?.wallets ?? [],
    legacyMnemonic: legacy?.mnemonic ?? null,
    create,
    unlock,
    lock,
    forget,
    setWallets,
  };
}
