import { useCallback, useEffect, useState } from "react";
import { Droplets, ExternalLink, RefreshCw } from "lucide-react";
import Button from "../ui/Button";
import SendDialog from "./SendDialog";
import { copyToClipboard } from "../../lib/clipboard";
import { loadNetwork } from "../../lib/loadNetwork";
import { CHAINS } from "../../lib/wallet";

const formatAmount = (value) =>
  Number(value).toLocaleString(undefined, { maximumFractionDigits: 6 });

const viewTx = (chain, id) => ({
  label: "View",
  onClick: () => window.open(CHAINS[chain].txExplorer(id), "_blank", "noopener,noreferrer"),
});

/** Testnet balance with refresh, faucet link and send action. */
export default function WalletBalance({ wallet }) {
  const chain = CHAINS[wallet.chain];
  const [balance, setBalance] = useState(null);
  const [status, setStatus] = useState("loading"); // loading | ready | error

  const refresh = useCallback(async () => {
    setStatus("loading");
    try {
      const network = await loadNetwork();
      setBalance(await network.getBalance(wallet.chain, wallet.address));
      setStatus("ready");
    } catch (err) {
      console.error(err);
      setStatus("error");
    }
  }, [wallet.chain, wallet.address]);

  useEffect(() => {
    refresh();
  }, [refresh]);

  const hasFunds = balance !== null && Number(balance) > 0;

  return (
    <div className="flex flex-wrap items-center justify-between gap-3 border-t border-white/5 bg-neutral-950/30 px-4 py-3">
      <div>
        <p className="text-xs tracking-wide text-neutral-500 uppercase">
          Balance <span className="rounded bg-white/10 px-1.5 py-0.5 text-[10px] normal-case">{chain.network}</span>
        </p>
        <p className="mt-1 font-mono text-sm" aria-live="polite">
          {status === "error" ? (
            <span className="text-neutral-500">Unavailable</span>
          ) : balance === null ? (
            <span className="text-neutral-500">Loading…</span>
          ) : (
            `${formatAmount(balance)} ${chain.symbol}`
          )}
        </p>
      </div>

      <div className="flex flex-wrap items-center gap-1.5">
        <Button size="icon" variant="ghost" title="Refresh balance" onClick={refresh} disabled={status === "loading"}>
          <RefreshCw className={`size-4 ${status === "loading" ? "animate-spin" : ""}`} />
        </Button>
        <a
          href={chain.faucet}
          target="_blank"
          rel="noreferrer"
          title={`Opens the ${chain.network} faucet. Paste this wallet's address there.`}
          onClick={() => copyToClipboard(wallet.address, "Address copied. Paste it into the faucet")}
          className="inline-flex h-8 items-center gap-1.5 rounded-lg border border-white/10 bg-white/5 px-3 text-sm font-medium text-neutral-100 transition-colors hover:bg-white/10"
        >
          <Droplets className="size-4" /> Get test {chain.symbol} <ExternalLink className="size-3 text-neutral-500" />
        </a>
        <SendDialog
          wallet={wallet}
          balance={balance}
          disabled={!hasFunds}
          onSent={(id) => {
            refresh();
            return viewTx(wallet.chain, id);
          }}
        />
      </div>
    </div>
  );
}
