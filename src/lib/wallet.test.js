import { describe, expect, it } from "vitest";
import bs58 from "bs58";
import {
  createMnemonic,
  deriveEthereumWallet,
  deriveSolanaWallet,
  isValidMnemonic,
  normalizeMnemonic,
} from "./wallet";

// Well-known Hardhat / Anvil development mnemonic.
const DEV_MNEMONIC = "test test test test test test test test test test test junk";

describe("mnemonics", () => {
  it("generates valid 12 and 24-word phrases", () => {
    expect(createMnemonic().split(" ")).toHaveLength(12);
    expect(createMnemonic(256).split(" ")).toHaveLength(24);
    expect(isValidMnemonic(createMnemonic())).toBe(true);
  });

  it("normalizes whitespace and casing", () => {
    expect(normalizeMnemonic("  Test   TEST\ntest ")).toBe("test test test");
    expect(isValidMnemonic(`  ${DEV_MNEMONIC.toUpperCase()}  `)).toBe(true);
  });

  it("rejects invalid phrases", () => {
    expect(isValidMnemonic("")).toBe(false);
    expect(isValidMnemonic("test ".repeat(12))).toBe(false); // bad checksum
    expect(isValidMnemonic("foo bar baz")).toBe(false);
  });
});

describe("ethereum derivation", () => {
  it("matches MetaMask / Hardhat addresses", () => {
    expect(deriveEthereumWallet(DEV_MNEMONIC, 0).address).toBe(
      "0xf39Fd6e51aad88F6F4ce6aB8827279cffFb92266"
    );
    expect(deriveEthereumWallet(DEV_MNEMONIC, 1).address).toBe(
      "0x70997970C51812dc3A010C7d01b50e0d17dc79C8"
    );
  });

  it("uses the standard BIP-44 path", () => {
    expect(deriveEthereumWallet(DEV_MNEMONIC, 3).path).toBe("m/44'/60'/0'/0/3");
  });
});

describe("solana derivation", () => {
  it("produces a 32-byte public key and matching 64-byte secret key", () => {
    const wallet = deriveSolanaWallet(DEV_MNEMONIC, 0);
    const pub = bs58.decode(wallet.address);
    const secret = bs58.decode(wallet.privateKey);
    expect(pub).toHaveLength(32);
    expect(secret).toHaveLength(64);
    expect(Buffer.from(secret.slice(32)).equals(Buffer.from(pub))).toBe(true);
    expect(wallet.path).toBe("m/44'/501'/0'/0'");
  });

  it("matches the known Phantom-style address for the dev mnemonic", () => {
    expect(deriveSolanaWallet(DEV_MNEMONIC, 0).address).toBe(
      "oeYf6KAJkLYhBuR8CiGc6L4D4Xtfepr85fuDgA9kq96"
    );
  });

  it("is deterministic and unique per account index", () => {
    const a = deriveSolanaWallet(DEV_MNEMONIC, 0).address;
    expect(deriveSolanaWallet(DEV_MNEMONIC, 0).address).toBe(a);
    expect(deriveSolanaWallet(DEV_MNEMONIC, 1).address).not.toBe(a);
  });
});
