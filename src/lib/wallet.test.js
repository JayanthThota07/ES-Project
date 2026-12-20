import { describe, expect, it } from "vitest";
import bs58 from "bs58";
import { hexlify, Mnemonic } from "ethers";
import {
  createMnemonic,
  deriveEthereumWallet,
  deriveSolanaWallet,
  isValidAddress,
  isValidMnemonic,
  normalizeMnemonic,
  slip10DeriveEd25519,
} from "./wallet";

// Well-known Hardhat / Anvil development mnemonic.
const DEV_MNEMONIC = "test test test test test test test test test test test junk";
// BIP-39 reference mnemonic (all-zero entropy), used by the official Trezor test vectors.
const ABANDON_MNEMONIC =
  "abandon abandon abandon abandon abandon abandon abandon abandon abandon abandon abandon about";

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

describe("official test vectors", () => {
  it("BIP-39: Trezor vector for all-zero entropy with passphrase TREZOR", () => {
    expect(Mnemonic.fromPhrase(ABANDON_MNEMONIC, "TREZOR").computeSeed()).toBe(
      "0xc55257c360c07c72029aebc1b53c05ed0362ada38ead3e3e9efa3708e53495531f09a6987599d18264c1e1c92f2cf141630c7a3c4ab7c81b2f001698e7463b04"
    );
  });

  // SLIP-0010 "Test vector 1 for ed25519", seed 000102030405060708090a0b0c0d0e0f.
  const SLIP10_SEED = "0x000102030405060708090a0b0c0d0e0f";
  it.each([
    [
      "m",
      "0x90046a93de5380a72b5e45010748567d5ea02bbf6522f979e05c0d8d8ca9fffb",
      "0x2b4be7f19ee27bbf30c667b642d5f4aa69fd169872f8fc3059c08ebae2eb19e7",
    ],
    [
      "m/0'",
      "0x8b59aa11380b624e81507a27fedda59fea6d0b779a778918a2fd3590e16e9c69",
      "0x68e0fe46dfb67e368c75379acec591dad19df3cde26e63b93a8e704f1dade7a3",
    ],
    [
      "m/0'/1'",
      "0xa320425f77d1b5c2505a6b1b27382b37368ee640e3557c315416801243552f14",
      "0xb1d0bad404bf35da785a64ca1ac54b2617211d2777696fbffaf208f746ae84f2",
    ],
    [
      "m/0'/1'/2'/2'/1000000000'",
      "0x68789923a0cac2cd5a29172a475fe9e0fb14cd6adb5ad98a3fa70333e7afa230",
      "0x8f94d394a8e8fd6b1bc2f3f49f5c47e385281d5c17e65324b0f62483e37e8793",
    ],
  ])("SLIP-10 ed25519 %s", (path, chainCode, key) => {
    const node = slip10DeriveEd25519(path, SLIP10_SEED);
    expect(hexlify(node.chainCode)).toBe(chainCode);
    expect(hexlify(node.key)).toBe(key);
  });

  it("SLIP-10 rejects non-hardened ed25519 paths", () => {
    expect(() => slip10DeriveEd25519("m/44'/501'/0", SLIP10_SEED)).toThrow(/hardened/);
  });

  it("matches the addresses Phantom and MetaMask show for the abandon…about phrase", () => {
    expect(deriveSolanaWallet(ABANDON_MNEMONIC, 0).address).toBe("HAgk14JpMQLgt6rVgv7cBQFJWFto5Dqxi472uT3DKpqk");
    expect(deriveEthereumWallet(ABANDON_MNEMONIC, 0).address).toBe("0x9858EfFD232B4033E47d90003D41EC34EcaEda94");
  });
});

describe("address validation", () => {
  it("accepts well-formed addresses", () => {
    expect(isValidAddress("ethereum", "0xf39Fd6e51aad88F6F4ce6aB8827279cffFb92266")).toBe(true);
    expect(isValidAddress("solana", "oeYf6KAJkLYhBuR8CiGc6L4D4Xtfepr85fuDgA9kq96")).toBe(true);
  });

  it("rejects malformed or cross-chain addresses", () => {
    expect(isValidAddress("ethereum", "0x1234")).toBe(false);
    expect(isValidAddress("ethereum", "oeYf6KAJkLYhBuR8CiGc6L4D4Xtfepr85fuDgA9kq96")).toBe(false);
    expect(isValidAddress("solana", "0xf39Fd6e51aad88F6F4ce6aB8827279cffFb92266")).toBe(false);
    expect(isValidAddress("solana", "not-base58-0OIl")).toBe(false);
  });
});
