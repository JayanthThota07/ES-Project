/**
 * Testnet access: balances and transfers on Solana devnet and Ethereum Sepolia.
 * (Test tokens come from the web faucets linked in CHAINS: both networks' RPC faucets are closed.)
 * This module is loaded with a dynamic import() so it's only downloaded when it's first used.
 */
import { JsonRpcProvider, Wallet, formatUnits, parseUnits } from "ethers";
import { buildTransferMessage, signTransaction } from "./solanaTx";
import { CHAINS } from "./wallet";

export const SOLANA_RPC = "https://api.devnet.solana.com";
export const SEPOLIA_RPC = "https://ethereum-sepolia-rpc.publicnode.com";
export const SEPOLIA_CHAIN_ID = 11155111;

const DECIMALS = { solana: CHAINS.solana.decimals, ethereum: CHAINS.ethereum.decimals };

let requestId = 0;
async function solanaRpc(method, params = []) {
  const res = await fetch(SOLANA_RPC, {
    method: "POST",
    headers: { "content-type": "application/json" },
    body: JSON.stringify({ jsonrpc: "2.0", id: ++requestId, method, params }),
  });
  if (res.status === 429) throw new Error("Devnet rate limit reached. Try again in a minute.");
  const json = await res.json().catch(() => null);
  if (json?.error) throw new Error(friendlySolanaError(json.error.message));
  if (!res.ok || !json) throw new Error(`Solana RPC error (${res.status})`);
  return json.result;
}

function friendlySolanaError(message = "") {
  if (/no record of a prior credit|insufficient (funds|lamports)|may not be used to pay transaction fees/i.test(message))
    return "Insufficient balance for this transfer and its fee.";
  if (/rent/i.test(message))
    return "The recipient would hold less than the rent-exempt minimum (~0.00089 SOL). Send a bit more.";
  return message;
}

let sepolia;
const sepoliaProvider = () =>
  (sepolia ??= new JsonRpcProvider(SEPOLIA_RPC, SEPOLIA_CHAIN_ID, { staticNetwork: true }));

const sleep = (ms) => new Promise((resolve) => setTimeout(resolve, ms));

async function waitForSolanaConfirmation(signature, timeoutMs = 60_000) {
  const deadline = Date.now() + timeoutMs;
  while (Date.now() < deadline) {
    const { value } = await solanaRpc("getSignatureStatuses", [[signature]]);
    const status = value[0];
    if (status?.err) throw new Error("The transaction failed on-chain.");
    if (status && ["confirmed", "finalized"].includes(status.confirmationStatus)) return;
    await sleep(1500);
  }
  throw new Error("Timed out waiting for confirmation. Check the explorer for its status.");
}

/** Balance as a decimal string in SOL / ETH. */
export async function getBalance(chain, address) {
  if (chain === "solana") {
    const { value } = await solanaRpc("getBalance", [address, { commitment: "confirmed" }]);
    return formatUnits(BigInt(value), DECIMALS.solana);
  }
  if (chain === "ethereum") {
    return formatUnits(await sepoliaProvider().getBalance(address), DECIMALS.ethereum);
  }
  throw new Error(`Unsupported chain: ${chain}`);
}

/**
 * Send `amount` (decimal string) of the native token from `wallet` to `to`, and wait for
 * confirmation. Returns the transaction signature / hash.
 */
export async function sendNative(wallet, to, amount) {
  if (wallet.chain === "solana") {
    const lamports = parseUnits(amount, DECIMALS.solana);
    const { value } = await solanaRpc("getLatestBlockhash", [{ commitment: "confirmed" }]);
    const message = buildTransferMessage({
      from: wallet.address,
      to,
      lamports,
      recentBlockhash: value.blockhash,
    });
    const { signature, bytes } = signTransaction(message, wallet.privateKey);
    await solanaRpc("sendTransaction", [
      btoa(String.fromCharCode(...bytes)),
      { encoding: "base64", preflightCommitment: "confirmed" },
    ]);
    await waitForSolanaConfirmation(signature);
    return signature;
  }

  if (wallet.chain === "ethereum") {
    const signer = new Wallet(wallet.privateKey, sepoliaProvider());
    try {
      const tx = await signer.sendTransaction({ to, value: parseUnits(amount, DECIMALS.ethereum) });
      await tx.wait(1);
      return tx.hash;
    } catch (err) {
      if (err.code === "INSUFFICIENT_FUNDS") throw new Error("Insufficient balance for this transfer and its gas fee.");
      throw new Error(err.shortMessage || err.message);
    }
  }

  throw new Error(`Unsupported chain: ${wallet.chain}`);
}
