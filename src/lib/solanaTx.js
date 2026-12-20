import bs58 from "bs58";
import nacl from "tweetnacl";

/**
 * Minimal Solana transaction builder for a single SOL transfer, written against the wire format
 * (https://solana.com/docs/core/transactions) instead of pulling in @solana/web3.js.
 * The output is checked byte-for-byte against web3.js in solanaTx.test.js.
 */

// The System Program id "11111111111111111111111111111111" is 32 zero bytes.
const SYSTEM_PROGRAM_ID = new Uint8Array(32);
const SYSTEM_INSTRUCTION_TRANSFER = 2;

/** Solana's "compact-u16" (shortvec) length prefix. */
export function encodeCompactU16(value) {
  const out = [];
  let rest = value;
  for (;;) {
    const byte = rest & 0x7f;
    rest >>= 7;
    if (rest === 0) {
      out.push(byte);
      return out;
    }
    out.push(byte | 0x80);
  }
}

/** Serialize the (legacy) message for a transfer of `lamports` from `from` to `to`. */
export function buildTransferMessage({ from, to, lamports, recentBlockhash }) {
  if (from === to) throw new Error("Sender and recipient must be different");
  const fromKey = bs58.decode(from);
  const toKey = bs58.decode(to);
  const blockhash = bs58.decode(recentBlockhash);
  if (fromKey.length !== 32 || toKey.length !== 32) throw new Error("Invalid Solana address");

  // SystemInstruction::Transfer { lamports: u64 } — u32 LE discriminator + u64 LE amount.
  const data = new Uint8Array(12);
  const view = new DataView(data.buffer);
  view.setUint32(0, SYSTEM_INSTRUCTION_TRANSFER, true);
  view.setBigUint64(4, BigInt(lamports), true);

  return Uint8Array.from([
    // Header: 1 required signature, 0 read-only signed accounts, 1 read-only unsigned (System Program).
    1, 0, 1,
    // Account keys: [fee payer + sender (writable, signer), recipient (writable), System Program].
    ...encodeCompactU16(3), ...fromKey, ...toKey, ...SYSTEM_PROGRAM_ID,
    ...blockhash,
    // One instruction: program index 2, accounts [0, 1], transfer data.
    ...encodeCompactU16(1),
    2, ...encodeCompactU16(2), 0, 1, ...encodeCompactU16(data.length), ...data,
  ]);
}

/** Sign a message with a base58 64-byte secret key. Returns the base58 signature and wire bytes. */
export function signTransaction(message, secretKeyBase58) {
  const signature = nacl.sign.detached(message, bs58.decode(secretKeyBase58));
  return {
    signature: bs58.encode(signature),
    bytes: Uint8Array.from([...encodeCompactU16(1), ...signature, ...message]),
  };
}
