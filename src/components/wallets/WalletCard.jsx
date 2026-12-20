import { useState } from "react";
import { motion } from "framer-motion";
import { Copy, ExternalLink, Eye, EyeOff, Trash2 } from "lucide-react";
import Button from "../ui/Button";
import ChainIcon from "./ChainIcon";
import WalletBalance from "./WalletBalance";
import { copyToClipboard } from "../../lib/clipboard";
import { CHAINS, shortenAddress } from "../../lib/wallet";

const CHAIN_STYLES = {
  solana: "from-sol-purple/15 via-transparent to-sol-green/10",
  ethereum: "from-eth/20 via-transparent to-transparent",
};

export default function WalletCard({ wallet, onDelete }) {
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

      <WalletBalance wallet={wallet} />
    </motion.li>
  );
}
