import nacl from "tweetnacl";
import bs58 from "bs58";
import { derivePath } from "ed25519-hd-key";
import { HDNodeWallet, Mnemonic, randomBytes } from "ethers";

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
    explorer: (address) => `https://solscan.io/account/${address}`,
  },
  ethereum: {
    id: "ethereum",
    name: "Ethereum",
    symbol: "ETH",
    coinType: 60,
    // MetaMask / Ledger Live convention
    path: (i) => `m/44'/60'/0'/0/${i}`,
    explorer: (address) => `https://etherscan.io/address/${address}`,
  },
};

export const normalizeMnemonic = (phrase) =>
  phrase.trim().toLowerCase().split(/\s+/).filter(Boolean).join(" ");

/** `strength` is the entropy in bits: 128 → 12 words, 256 → 24 words. */
export const createMnemonic = (strength = 128) =>
  Mnemonic.fromEntropy(randomBytes(strength / 8)).phrase;

export const isValidMnemonic = (phrase) => {
  const normalized = normalizeMnemonic(phrase);
  const count = normalized.split(" ").length;
  return (count === 12 || count === 24) && Mnemonic.isValidMnemonic(normalized);
};

/** Solana uses ed25519 keys derived with SLIP-0010. */
export const deriveSolanaWallet = (mnemonic, index) => {
  const path = CHAINS.solana.path(index);
  const seed = Mnemonic.fromPhrase(normalizeMnemonic(mnemonic)).computeSeed(); // 0x-prefixed hex
  const { key } = derivePath(path, seed.slice(2));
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

export const shortenAddress = (address, chars = 6) =>
  address.length <= chars * 2 + 3
    ? address
    : `${address.slice(0, chars)}…${address.slice(-chars)}`;
