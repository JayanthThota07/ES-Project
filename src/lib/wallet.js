import nacl from "tweetnacl";
import bs58 from "bs58";
import { HDNodeWallet, Mnemonic, computeHmac, concat, getBytes, toUtf8Bytes } from "ethers";

/**
 * Supported chains. `coinType` is the SLIP-44 coin type used in the BIP-44 path.
 * Paths follow the conventions used by the most popular wallets so that the
 * addresses generated here match what users see in Phantom / MetaMask.
 */
export const CHAINS = {
  solana: {
    id: "solana",
    name: "Solana",
    symbol: "SOL",
    coinType: 501,
    // Phantom / Solflare / Backpack convention
    path: (i) => `m/44'/501'/${i}'/0'`,
    decimals: 9,
    network: "Devnet",
    faucet: "https://faucet.solana.com",
    explorer: (address) => `https://explorer.solana.com/address/${address}?cluster=devnet`,
    txExplorer: (sig) => `https://explorer.solana.com/tx/${sig}?cluster=devnet`,
  },
  ethereum: {
    id: "ethereum",
    name: "Ethereum",
    symbol: "ETH",
    coinType: 60,
    // MetaMask / Ledger Live convention
    path: (i) => `m/44'/60'/0'/0/${i}`,
    decimals: 18,
    network: "Sepolia",
    faucet: "https://cloud.google.com/application/web3/faucet/ethereum/sepolia",
    explorer: (address) => `https://sepolia.etherscan.io/address/${address}`,
    txExplorer: (hash) => `https://sepolia.etherscan.io/tx/${hash}`,
  },
};

export const normalizeMnemonic = (phrase) =>
  phrase.trim().toLowerCase().split(/\s+/).filter(Boolean).join(" ");

/** `strength` is the entropy in bits: 128 → 12 words, 256 → 24 words. */
export const createMnemonic = (strength = 128) =>
  Mnemonic.fromEntropy(crypto.getRandomValues(new Uint8Array(strength / 8))).phrase;

export const isValidMnemonic = (phrase) => {
  const normalized = normalizeMnemonic(phrase);
  const count = normalized.split(" ").length;
  return (count === 12 || count === 24) && Mnemonic.isValidMnemonic(normalized);
};

const HARDENED = 0x80000000;
const ED25519_CURVE = toUtf8Bytes("ed25519 seed");

/**
 * SLIP-0010 key derivation for ed25519 (https://github.com/satoshilabs/slips/blob/master/slip-0010.md).
 * ed25519 only supports hardened children, so every path segment must end in `'`.
 * Returns the 32-byte private key and chain code for `path`, derived from `seed` (bytes or hex).
 */
export const slip10DeriveEd25519 = (path, seed) => {
  const segments = path.split("/");
  if (segments.shift() !== "m") throw new Error(`Invalid derivation path: ${path}`);

  let I = getBytes(computeHmac("sha512", ED25519_CURVE, getBytes(seed)));
  let key = I.slice(0, 32);
  let chainCode = I.slice(32);

  for (const segment of segments) {
    const match = /^(\d+)'$/.exec(segment);
    if (!match) throw new Error(`ed25519 only supports hardened derivation, got "${segment}"`);
    const index = Number(match[1]);
    if (index >= HARDENED) throw new Error(`Path index out of range: ${segment}`);

    const indexBytes = new Uint8Array(4);
    new DataView(indexBytes.buffer).setUint32(0, index + HARDENED);
    I = getBytes(computeHmac("sha512", chainCode, concat([new Uint8Array([0]), key, indexBytes])));
    key = I.slice(0, 32);
    chainCode = I.slice(32);
  }

  return { key, chainCode };
};

/** Solana uses ed25519 keys derived with SLIP-0010. */
export const deriveSolanaWallet = (mnemonic, index) => {
  const path = CHAINS.solana.path(index);
  const seed = Mnemonic.fromPhrase(normalizeMnemonic(mnemonic)).computeSeed(); // 0x-prefixed hex
  const { key } = slip10DeriveEd25519(path, seed);
  const { publicKey, secretKey } = nacl.sign.keyPair.fromSeed(key);

  return {
    chain: "solana",
    index,
    path,
    address: bs58.encode(publicKey),
    privateKey: bs58.encode(secretKey),
  };
};

/** Ethereum uses secp256k1 keys derived with standard BIP-32. */
export const deriveEthereumWallet = (mnemonic, index) => {
  const path = CHAINS.ethereum.path(index);
  const wallet = HDNodeWallet.fromMnemonic(
    Mnemonic.fromPhrase(normalizeMnemonic(mnemonic)),
    path
  );

  return {
    chain: "ethereum",
    index,
    path,
    address: wallet.address,
    privateKey: wallet.privateKey,
  };
};

export const deriveWallet = (chain, mnemonic, index) => {
  if (chain === "solana") return deriveSolanaWallet(mnemonic, index);
  if (chain === "ethereum") return deriveEthereumWallet(mnemonic, index);
  throw new Error(`Unsupported chain: ${chain}`);
};

/** Basic format check for a recipient address on `chain`. */
export const isValidAddress = (chain, address) => {
  const value = address.trim();
  if (chain === "ethereum") return /^0x[0-9a-fA-F]{40}$/.test(value);
  if (chain === "solana") {
    try {
      return bs58.decode(value).length === 32;
    } catch {
      return false;
    }
  }
  return false;
};

export const shortenAddress = (address, chars = 6) =>
  address.length <= chars * 2 + 3
    ? address
    : `${address.slice(0, chars)}…${address.slice(-chars)}`;
