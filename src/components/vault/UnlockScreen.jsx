import { useState } from "react";
import { LockKeyhole, Unlock } from "lucide-react";
import { toast } from "sonner";
import Button from "../ui/Button";
import ConfirmDialog from "../ui/ConfirmDialog";
import TextField from "../ui/TextField";
import { WrongPasswordError } from "../../lib/vault";

export default function UnlockScreen({ onUnlock, onForget }) {
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);
  const [confirmOpen, setConfirmOpen] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!password) return;
    setBusy(true);
    setError("");
    try {
      await onUnlock(password);
    } catch (err) {
      setError(err instanceof WrongPasswordError ? "Incorrect password" : "Couldn't open the saved wallet.");
      setBusy(false);
    }
  };

  return (
    <section className="mx-auto max-w-md rounded-2xl border border-white/10 bg-neutral-900/60 p-6 sm:p-8">
      <div className="mb-6 flex flex-col items-center text-center">
        <span className="mb-4 flex size-12 items-center justify-center rounded-full bg-white/10">
          <LockKeyhole className="size-6" />
        </span>
        <h2 className="text-lg font-semibold">Wallet locked</h2>
        <p className="mt-1 text-sm text-neutral-400">Enter your password to decrypt your recovery phrase and wallets.</p>
      </div>

      <form onSubmit={handleSubmit} className="space-y-4">
        <TextField
          label="Password"
          type="password"
          autoComplete="current-password"
          autoFocus
          value={password}
          onChange={(e) => {
            setPassword(e.target.value);
            setError("");
          }}
          error={error}
        />
        <Button type="submit" variant="primary" disabled={!password || busy} className="w-full justify-center">
          <Unlock className="size-4" /> {busy ? "Unlocking…" : "Unlock"}
        </Button>
      </form>

      <div className="mt-6 border-t border-white/5 pt-4 text-center">
        <ConfirmDialog
          open={confirmOpen}
          onOpenChange={setConfirmOpen}
          trigger={
            <button className="text-xs text-neutral-500 underline-offset-4 hover:text-neutral-300 hover:underline">
              Forgot password? Reset this wallet
            </button>
          }
          title="Reset this wallet?"
          description="Without the password the saved data can't be decrypted. This deletes it from this browser — you can restore your wallets later by importing your recovery phrase."
          confirmLabel="Delete saved wallet"
          onConfirm={() => {
            onForget();
            toast("Saved wallet deleted");
          }}
        />
      </div>
    </section>
  );
}
