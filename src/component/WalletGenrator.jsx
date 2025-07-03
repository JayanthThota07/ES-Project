import React, { useState, useEffect } from "react";
import nacl from "tweetnacl";
import bs58 from "bs58";
import { mnemonicToSeedSync, validateMnemonic } from "bip39";
import { derivePath } from "ed25519-hd-key";
import { Keypair } from "@solana/web3.js";
import { ethers } from "ethers";
import { Eye, EyeOff, Trash } from "lucide-react";
import { toast } from "sonner";

const WalletGenerator = () => {
  const [mnemonic, setMnemonic] = useState("");
  const [wallets, setWallets] = useState([]);
  const [pathType, setPathType] = useState(""); // "501" for Solana, "60" for Ethereum
  const [visiblePrivateKeys, setVisiblePrivateKeys] = useState([]);

  useEffect(() => {
    const storedWallets = localStorage.getItem("wallets");

    if (storedWallets) {
      const parsed = JSON.parse(storedWallets);
      setWallets(parsed);
      setVisiblePrivateKeys(parsed.map(() => false));
    }
  }, []);

  const copyToClipboard = (content) => {
    navigator.clipboard.writeText(content);
    toast.success("Copied to clipboard!");
  };

  const togglePrivateKeyVisibility = (index) => {
    setVisiblePrivateKeys((prev) =>
      prev.map((v, i) => (i === index ? !v : v))
    );
  };

  const handleClearWallets = () => {
    localStorage.removeItem("wallets");
    setWallets([]);
    setVisiblePrivateKeys([]);
  };

  const handleDeleteWallet = (index) => {
    const updatedWallets = wallets.filter((_, i) => i !== index);
    setWallets(updatedWallets);
    localStorage.setItem("wallets", JSON.stringify(updatedWallets));
    setVisiblePrivateKeys(updatedWallets.map(() => false));
    toast.success("Wallet deleted.");
  };

  const generateWalletFromMnemonic = (accountIndex = 0, type) => {
    try {
      const seedBuffer = mnemonicToSeedSync(mnemonic);
      const path = `m/44'/${type}'/0'/${accountIndex}'`;
      const { key: derivedSeed } = derivePath(path, seedBuffer.toString("hex"));

      let publicKeyEncoded, privateKeyEncoded;

      if (type === "501") {
        const { secretKey } = nacl.sign.keyPair.fromSeed(derivedSeed);
        const keypair = Keypair.fromSecretKey(secretKey);
        privateKeyEncoded = bs58.encode(secretKey);
        publicKeyEncoded = keypair.publicKey.toBase58();
      } else if (type === "60") {
        const privateKey = Buffer.from(derivedSeed).toString("hex");
        privateKeyEncoded = privateKey;
        const wallet = new ethers.Wallet(privateKey);
        publicKeyEncoded = wallet.address;
      } else {
        toast.error("Unsupported path type.");
        return null;
      }

      return {
        publicKey: publicKeyEncoded,
        privateKey: privateKeyEncoded,
        mnemonic,
        path,
        type, // Store chain type with wallet
      };
    } catch (e) {
      toast.error("Error generating wallet.");
      return null;
    }
  };

  const handleAddWallet = () => {
    if (!mnemonic || !pathType) {
      toast.error("Please provide a mnemonic and select a blockchain.");
      return;
    }

    const words = mnemonic.trim().split(/\s+/);
    if (words.length !== 12) {
      toast.error("Mnemonic must be exactly 12 words.");
      return;
    }

    if (!validateMnemonic(mnemonic)) {
      toast.error("Invalid mnemonic phrase.");
      return;
    }

    const wallet = generateWalletFromMnemonic(wallets.length, pathType);
    if (wallet) {
      const updatedWallets = [...wallets, wallet];
      setWallets(updatedWallets);
      setVisiblePrivateKeys([...visiblePrivateKeys, false]);
      localStorage.setItem("wallets", JSON.stringify(updatedWallets));
      toast.success(`${pathType === "501" ? "Solana" : "Ethereum"} wallet added!`);
    }
  };

  return (
    <div className="p-4 space-y-6 my-7">
      <h1 className="text-2xl font-bold">Wallet Generator</h1>

      <div className="space-y-4">
        <textarea
          value={mnemonic}
          onChange={(e) => setMnemonic(e.target.value)}
          placeholder="Enter 12-word mnemonic..."
          className="w-full border rounded p-2"
        />

        <div className="flex justify-start gap-2 ">
          <button
            onClick={() => setPathType("501")}
            className={`px-4 py-2 rounded font-medium border border-slate-50 ${
              pathType === "501" ? "bg-violet-300 text-white" : "bg-neutral-900 text-white"
            }`}
          >
            Solana
          </button>
          <button
            onClick={() => setPathType("60")}
            className={`px-4 py-2 rounded font-medium border border-slate-50 ${
              pathType === "60" ? "bg-purple-200 text-white" : "bg-neutral-900 text-white"
            }`}
          >
            Ethereum
          </button>
              <div className="flex justify-end">
          <button
            onClick={handleAddWallet}
            className="px-4 py-2 bg-black text-white rounded font-medium border border-slate-50 "
          >
            Add Wallet
          </button>

          <button
            onClick={handleClearWallets}
            className="px-4 py-2 bg-red-500 text-white rounded font-medium border border-slate-50 "
          >
            Clear All
          </button>
          </div>
        </div>
      </div>

      {wallets.length > 0 && (
        <div className="grid gap-4">
          {wallets.map((wallet, index) => (
            <div
              key={index}
              className={`border p-4 rounded shadow-sm space-y-2 text-white ${
                wallet.type === "501"
                  ? "bg-blue-700"
                  : wallet.type === "60"
                  ? "bg-green-700"
                  : "bg-neutral-800"
              }`}
            >
              <div className="flex justify-between items-center">
                <h2 className="text-lg font-semibold">Wallet {index + 1}</h2>
                <button onClick={() => handleDeleteWallet(index)}>
                  <Trash className="text-red-300" />
                </button>
              </div>

              <div
                onClick={() => copyToClipboard(wallet.publicKey)}
                className="cursor-pointer"
              >
                <strong>Public Key:</strong>
                <p className="truncate text-slate-200">{wallet.publicKey}</p>
              </div>

              <div>
                <strong>Private Key:</strong>
                <div className="flex items-center gap-2">
                  <p
                    className="truncate cursor-pointer text-slate-300"
                    onClick={() => copyToClipboard(wallet.privateKey)}
                  >
                    {visiblePrivateKeys[index]
                      ? wallet.privateKey
                      : "•".repeat(20)}
                  </p>
                  <button onClick={() => togglePrivateKeyVisibility(index)}>
                    {visiblePrivateKeys[index] ? <EyeOff /> : <Eye />}
                  </button>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
};

export default WalletGenerator;
