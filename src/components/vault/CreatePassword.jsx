import { useState } from "react";
import { ArrowLeft, Lock } from "lucide-react";
import { toast } from "sonner";
import Button from "../ui/Button";
import TextField from "../ui/TextField";
import { passwordStrength } from "../../lib/vault";

export const MIN_PASSWORD_LENGTH = 8;
const STRENGTH_LABELS = ["Too weak", "Weak", "Fair", "Good", "Strong"];
const STRENGTH_COLORS = ["bg-red-500", "bg-red-500", "bg-amber-400", "bg-emerald-400", "bg-emerald-400"];

/** Step shown after a phrase is generated or imported: choose the password that encrypts it. */
export default function CreatePassword({ onCreate, onBack, migrating = false }) {
  const [password, setPassword] = useState("");
  const [confirm, setConfirm] = useState("");
  const [busy, setBusy] = useState(false);

  const strength = passwordStrength(password);
  const tooShort = password.length > 0 && password.length < MIN_PASSWORD_LENGTH;
  const mismatch = confirm.length > 0 && confirm !== password;
  const valid = password.length >= MIN_PASSWORD_LENGTH && confirm === password;

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!valid) return;
    setBusy(true);
    try {
      await onCreate(password);
      toast.success("Wallet encrypted and saved");
    } catch (err) {
      console.error(err);
      toast.error("Couldn't encrypt the wallet in this browser.");
      setBusy(false);
    }
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-4">
      <p className="text-sm text-neutral-400">
        {migrating
          ? "Your existing phrase was stored without encryption. Choose a password to encrypt it — the plain-text copy is deleted afterwards."
          : "Choose a password. It encrypts your phrase and wallets in this browser (AES-256-GCM), and you'll need it to unlock them."}
      </p>

      <div className="grid gap-4 sm:grid-cols-2">
        <div>
          <TextField
            label="Password"
            type="password"
            autoComplete="new-password"
            autoFocus
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            error={tooShort ? `Use at least ${MIN_PASSWORD_LENGTH} characters` : undefined}
          />
          {password.length > 0 && !tooShort && (
            <div className="mt-2 flex items-center gap-2" aria-live="polite">
              <div className="flex flex-1 gap-1">
                {[0, 1, 2, 3].map((i) => (
                  <span
                    key={i}
                    className={`h-1 flex-1 rounded-full ${i < strength ? STRENGTH_COLORS[strength] : "bg-white/10"}`}
                  />
                ))}
              </div>
              <span className="text-xs text-neutral-400">{STRENGTH_LABELS[strength]}</span>
            </div>
          )}
        </div>
        <TextField
          label="Confirm password"
          type="password"
          autoComplete="new-password"
          value={confirm}
          onChange={(e) => setConfirm(e.target.value)}
          error={mismatch ? "Passwords don't match" : undefined}
        />
      </div>

      <div className="flex flex-wrap items-center justify-between gap-2">
        {onBack ? (
          <Button variant="ghost" size="sm" onClick={onBack} disabled={busy}>
            <ArrowLeft className="size-4" /> Back
          </Button>
        ) : (
          <span />
        )}
        <Button type="submit" variant="primary" disabled={!valid || busy}>
          <Lock className="size-4" /> {busy ? "Encrypting…" : "Encrypt & continue"}
        </Button>
      </div>
    </form>
  );
}
