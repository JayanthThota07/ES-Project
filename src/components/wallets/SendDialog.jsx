import { useState } from "react";
import { Send } from "lucide-react";
import { toast } from "sonner";
import Button from "../ui/Button";
import Modal, { ModalClose } from "../ui/Modal";
import TextField from "../ui/TextField";
import { loadNetwork } from "../../lib/loadNetwork";
import { validateTransfer } from "../../lib/transfer";
import { CHAINS } from "../../lib/wallet";

export default function SendDialog({ wallet, balance, disabled, onSent }) {
  const chain = CHAINS[wallet.chain];
  const [open, setOpen] = useState(false);
  const [to, setTo] = useState("");
  const [amount, setAmount] = useState("");
  const [busy, setBusy] = useState(false);

  const errors = validateTransfer({ chain: wallet.chain, from: wallet.address, to, amount, balance });

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!errors.valid) return;
    setBusy(true);
    const id = toast.loading(`Sending ${amount} ${chain.symbol}… waiting for confirmation`);
    try {
      const network = await loadNetwork();
      const txId = await network.sendNative(wallet, to.trim(), amount.trim());
      toast.success(`Sent ${amount} ${chain.symbol}`, { id, action: onSent?.(txId) });
      setOpen(false);
      setTo("");
      setAmount("");
    } catch (err) {
      console.error(err);
      toast.error(err.message, { id });
    } finally {
      setBusy(false);
    }
  };

  return (
    <Modal
      open={open}
      onOpenChange={(next) => !busy && setOpen(next)}
      trigger={
        <Button size="sm" variant="primary" disabled={disabled}>
          <Send className="size-4" /> Send
        </Button>
      }
      title={`Send ${chain.network} ${chain.symbol}`}
      description={`From ${chain.name} account ${wallet.index + 1}. Test tokens only — they have no real value.`}
    >
      <form onSubmit={handleSubmit} className="mt-5 space-y-4">
        <TextField
          label="Recipient address"
          value={to}
          onChange={(e) => setTo(e.target.value)}
          placeholder={wallet.chain === "ethereum" ? "0x…" : "Base58 address"}
          spellCheck={false}
          autoComplete="off"
          className="font-mono"
          error={errors.to}
        />
        <TextField
          label={`Amount (${chain.symbol})`}
          value={amount}
          onChange={(e) => setAmount(e.target.value)}
          inputMode="decimal"
          placeholder="0.1"
          autoComplete="off"
          error={errors.amount}
          hint={balance !== null ? `Available: ${balance} ${chain.symbol} (network fee is deducted too)` : undefined}
        />
        <div className="flex justify-end gap-2 pt-2">
          <ModalClose asChild>
            <Button variant="ghost" disabled={busy}>
              Cancel
            </Button>
          </ModalClose>
          <Button type="submit" variant="primary" disabled={!errors.valid || busy}>
            <Send className="size-4" /> {busy ? "Sending…" : "Send"}
          </Button>
        </div>
      </form>
    </Modal>
  );
}
