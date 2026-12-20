import { useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { Copy, ExternalLink, Eye, EyeOff, Plus, Trash2, Wallet } from "lucide-react";
import { toast } from "sonner";
import Button from "./ui/Button";
import ConfirmDialog from "./ui/ConfirmDialog";
import ChainIcon from "./ChainIcon";
import { copyToClipboard } from "../lib/clipboard";
import { CHAINS, deriveWallet, shortenAddress } from "../lib/wallet";

const CHAIN_STYLES = {
  solana: "from-sol-purple/15 via-transparent to-sol-green/10",
  ethereum: "from-eth/20 via-transparent to-transparent",
};

function WalletCard({ wallet, onDelete }) {
  const [showKey, setShowKey] = useState(false);
  const chain = CHAINS[wallet.chain];

  return (
    <motion.li
      layout
      initial={{ opacity: 0, y: 12 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, scale: 0.97 }}
      transition={{ duration: 0.2 }}
      className={`overflow-hidden rounded-xl border border-white/10 bg-gradient-to-br ${CHAIN_STYLES[wallet.chain]} bg-neutral-900`}
    >
      <div className="flex items-center justify-between border-b border-white/5 px-4 py-3">
        <div className="flex items-center gap-3">
          <span className="flex size-9 items-center justify-center rounded-lg bg-neutral-950/60">
            <ChainIcon chain={wallet.chain} />
          </span>
          <div>
            <p className="font-medium">
              {chain.name} · Account {wallet.index + 1}
            </p>
            <p className="font-mono text-xs text-neutral-500">{wallet.path}</p>
          </div>
        </div>
        <div className="flex items-center gap-1">
          <a
            href={chain.explorer(wallet.address)}
            target="_blank"
            rel="noreferrer"
            title="View on explorer"
            className="inline-flex size-8 items-center justify-center rounded-lg text-neutral-400 transition-colors hover:bg-white/5 hover:text-white"
          >
            <ExternalLink className="size-4" />
          </a>
          <Button size="icon" variant="ghost" title="Remove wallet" onClick={onDelete}>
            <Trash2 className="size-4" />
          </Button>
        </div>
      </div>

      <dl className="space-y-3 px-4 py-4 text-sm">
        <div>
          <dt className="mb-1 text-xs tracking-wide text-neutral-500 uppercase">Address</dt>
          <dd className="flex items-center gap-2">
            <button
              onClick={() => copyToClipboard(wallet.address, "Address copied")}
              className="min-w-0 truncate text-left font-mono text-neutral-200 hover:text-white"
              title={wallet.address}
            >
              <span className="hidden sm:inline">{wallet.address}</span>
              <span className="sm:hidden">{shortenAddress(wallet.address, 8)}</span>
            </button>
            <Button
              size="icon"
              variant="ghost"
              title="Copy address"
              className="shrink-0"
              onClick={() => copyToClipboard(wallet.address, "Address copied")}
            >
              <Copy className="size-4" />
            </Button>
          </dd>
        </div>
        <div>
          <dt className="mb-1 text-xs tracking-wide text-neutral-500 uppercase">Private key</dt>
          <dd className="flex items-center gap-2">
            <span
              className={`min-w-0 truncate font-mono ${showKey ? "text-amber-200/90" : "text-neutral-500"}`}
            >
              {showKey ? wallet.privateKey : "•".repeat(44)}
            </span>
            <Button
              size="icon"
              variant="ghost"
              className="shrink-0"
              title={showKey ? "Hide private key" : "Show private key"}
              onClick={() => setShowKey((s) => !s)}
            >
              {showKey ? <EyeOff className="size-4" /> : <Eye className="size-4" />}
            </Button>
            <Button
              size="icon"
              variant="ghost"
              className="shrink-0"
              title="Copy private key"
              onClick={() => copyToClipboard(wallet.privateKey, "Private key copied")}
            >
              <Copy className="size-4" />
            </Button>
          </dd>
        </div>
      </dl>
    </motion.li>
  );
}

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
