import { describe, expect, it } from "vitest";
import { Keypair, PublicKey, SystemProgram, Transaction } from "@solana/web3.js";
import bs58 from "bs58";
import { buildTransferMessage, encodeCompactU16, signTransaction } from "./solanaTx";
import { deriveSolanaWallet } from "./wallet";

const DEV_MNEMONIC = "test test test test test test test test test test test junk";
const sender = deriveSolanaWallet(DEV_MNEMONIC, 0);
const recipient = deriveSolanaWallet(DEV_MNEMONIC, 1);
const BLOCKHASH = "5j183dbPdcveVQA9uqJ4JDm6v64m2jyijtMCcrWJuwN";

/** The same transfer built with the official SDK (a dev-only dependency). */
function referenceTransaction(lamports) {
  const tx = new Transaction({ feePayer: new PublicKey(sender.address), recentBlockhash: BLOCKHASH });
  tx.add(
    SystemProgram.transfer({
      fromPubkey: new PublicKey(sender.address),
      toPubkey: new PublicKey(recipient.address),
      lamports,
    })
  );
  return tx;
}

describe("solana transfer transaction", () => {
  it.each([1n, 1_500_000_000n, 2n ** 64n - 1n])("serializes the message exactly like web3.js (%s lamports)", (lamports) => {
    const ours = buildTransferMessage({ from: sender.address, to: recipient.address, lamports, recentBlockhash: BLOCKHASH });
    expect(Buffer.from(ours).toString("hex")).toBe(referenceTransaction(lamports).serializeMessage().toString("hex"));
  });

  it("produces the same signed wire bytes as web3.js", () => {
    const message = buildTransferMessage({ from: sender.address, to: recipient.address, lamports: 42n, recentBlockhash: BLOCKHASH });
    const { signature, bytes } = signTransaction(message, sender.privateKey);

    const reference = referenceTransaction(42n);
    reference.sign(Keypair.fromSecretKey(bs58.decode(sender.privateKey)));

    expect(Buffer.from(bytes).toString("hex")).toBe(reference.serialize().toString("hex"));
    expect(signature).toBe(bs58.encode(reference.signature));
  });

  it("refuses to send to itself", () => {
    expect(() =>
      buildTransferMessage({ from: sender.address, to: sender.address, lamports: 1n, recentBlockhash: BLOCKHASH })
    ).toThrow(/different/);
  });

  it("encodes compact-u16 lengths", () => {
    expect(encodeCompactU16(0)).toEqual([0]);
    expect(encodeCompactU16(127)).toEqual([0x7f]);
    expect(encodeCompactU16(128)).toEqual([0x80, 0x01]);
    expect(encodeCompactU16(16384)).toEqual([0x80, 0x80, 0x01]);
  });
});
