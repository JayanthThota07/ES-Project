import { useState } from "react";
import { AnimatePresence } from "framer-motion";
import { Plus, Trash2, Wallet } from "lucide-react";
import { toast } from "sonner";
import Button from "../ui/Button";
import ConfirmDialog from "../ui/ConfirmDialog";
import ChainIcon from "./ChainIcon";
import WalletCard from "./WalletCard";
import { CHAINS, deriveWallet } from "../../lib/wallet";

export default function WalletManager({ mnemonic, wallets, setWallets }) {
  const [chain, setChain] = useState("solana");
  const [confirmOpen, setConfirmOpen] = useState(false);
  const disabled = !mnemonic;

  const countFor = (id) => wallets.filter((w) => w.chain === id).length;

  const addWallet = () => {
    // Next unused account index for this chain, so deleting never causes duplicates.
    const used = wallets.filter((w) => w.chain === chain).map((w) => w.index);
    const index = used.length ? Math.max(...used) + 1 : 0;
    try {
      const wallet = { id: crypto.randomUUID(), ...deriveWallet(chain, mnemonic, index) };
      setWallets([...wallets, wallet]);
      toast.success(`${CHAINS[chain].name} account ${index + 1} created`);
    } catch (err) {
      console.error(err);
      toast.error("Couldn't derive a wallet from this phrase.");
    }
  };

  const removeWallet = (id) => {
    setWallets(wallets.filter((w) => w.id !== id));
    toast("Wallet removed");
  };

  return (
    <section
      className={`rounded-2xl border border-white/10 bg-neutral-900/60 p-5 transition-opacity sm:p-7 ${
        disabled ? "opacity-50" : ""
      }`}
      aria-disabled={disabled}
    >
      <div className="mb-6 flex flex-col gap-4 sm:flex-row sm:items-start sm:justify-between">
        <div className="flex items-start gap-4">
          <span className="flex size-8 shrink-0 items-center justify-center rounded-full bg-white/10 text-sm font-semibold">
            2
          </span>
          <div>
            <h2 className="text-lg font-semibold">Wallets</h2>
            <p className="text-sm text-neutral-400">
              {disabled
                ? "Set up a recovery phrase first."
                : "Derive as many accounts as you like — they're all recoverable from your phrase."}
            </p>
          </div>
        </div>
        {wallets.length > 0 && (
          <ConfirmDialog
            open={confirmOpen}
            onOpenChange={setConfirmOpen}
            trigger={
              <Button size="sm" variant="danger" className="self-start">
                <Trash2 className="size-4" /> Clear all
              </Button>
            }
            title="Remove all wallets?"
            description="Wallets are only removed from this list. You can re-derive them at any time from your recovery phrase."
            confirmLabel="Remove all"
            onConfirm={() => setWallets([])}
          />
        )}
      </div>

      <div className="flex flex-col gap-3 sm:flex-row sm:items-center">
        <div className="grid grid-cols-2 gap-2 sm:flex">
          {Object.values(CHAINS).map((c) => (
            <button
              key={c.id}
              disabled={disabled}
              onClick={() => setChain(c.id)}
              className={`flex items-center justify-center gap-2 rounded-lg border px-4 py-2 text-sm font-medium transition-colors ${
                chain === c.id
                  ? "border-white/30 bg-white/10 text-white"
                  : "border-white/10 text-neutral-400 hover:text-white"
              }`}
            >
              <ChainIcon chain={c.id} className="size-4" />
              {c.name}
              <span className="rounded bg-white/10 px-1.5 text-xs text-neutral-300">
                {countFor(c.id)}
              </span>
            </button>
          ))}
        </div>
        <Button variant="primary" disabled={disabled} onClick={addWallet} className="justify-center sm:ml-auto">
          <Plus className="size-4" /> Add {CHAINS[chain].name} wallet
        </Button>
      </div>

      {wallets.length === 0 ? (
        <div className="mt-6 flex flex-col items-center justify-center gap-2 rounded-xl border border-dashed border-white/10 py-12 text-center text-sm text-neutral-500">
          <Wallet className="size-6" />
          No wallets yet
        </div>
      ) : (
        <ul className="mt-6 grid gap-3">
          <AnimatePresence initial={false}>
            {wallets.map((wallet) => (
              <WalletCard key={wallet.id} wallet={wallet} onDelete={() => removeWallet(wallet.id)} />
            ))}
          </AnimatePresence>
        </ul>
      )}
    </section>
  );
}
