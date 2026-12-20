import { useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { Copy, Download, Eye, EyeOff, KeyRound, RotateCcw, Sparkles } from "lucide-react";
import { toast } from "sonner";
import Button from "../ui/Button";
import ConfirmDialog from "../ui/ConfirmDialog";
import CreatePassword from "../vault/CreatePassword";
import { copyToClipboard } from "../../lib/clipboard";
import { createMnemonic, isValidMnemonic, normalizeMnemonic } from "../../lib/wallet";

function SetupView({ onMnemonic }) {
  const [mode, setMode] = useState("generate");
  const [input, setInput] = useState("");
  const [strength, setStrength] = useState(128);

  const wordCount = input.trim() ? input.trim().split(/\s+/).length : 0;
  const valid = isValidMnemonic(input);

  const handleImport = (e) => {
    e.preventDefault();
    if (!valid) {
      toast.error("That isn't a valid 12 or 24-word recovery phrase.");
      return;
    }
    onMnemonic(normalizeMnemonic(input));
    toast.success("Recovery phrase accepted");
  };

  return (
    <div>
      <div className="inline-flex rounded-lg border border-white/10 bg-white/5 p-1 text-sm">
        {[
          ["generate", "Create new"],
          ["import", "Import existing"],
        ].map(([value, label]) => (
          <button
            key={value}
            onClick={() => setMode(value)}
            className={`rounded-md px-3 py-1.5 font-medium transition-colors ${
              mode === value ? "bg-white text-neutral-950" : "text-neutral-400 hover:text-white"
            }`}
          >
            {label}
          </button>
        ))}
      </div>

      {mode === "generate" ? (
        <div className="mt-6 flex flex-col gap-4 sm:flex-row sm:items-center">
          <div className="flex items-center gap-2 text-sm text-neutral-400">
            Length
            {[128, 256].map((s) => (
              <button
                key={s}
                onClick={() => setStrength(s)}
                className={`rounded-md border px-2.5 py-1 font-medium transition-colors ${
                  strength === s
                    ? "border-white/30 bg-white/10 text-white"
                    : "border-white/10 text-neutral-400 hover:text-white"
                }`}
              >
                {s === 128 ? 12 : 24} words
              </button>
            ))}
          </div>
          <Button
            variant="primary"
            className="sm:ml-auto"
            onClick={() => {
              onMnemonic(createMnemonic(strength));
              toast.success("New recovery phrase generated");
            }}
          >
            <Sparkles className="size-4" /> Generate phrase
          </Button>
        </div>
      ) : (
        <form onSubmit={handleImport} className="mt-6 space-y-3">
          <textarea
            value={input}
            onChange={(e) => setInput(e.target.value)}
            rows={3}
            spellCheck={false}
            autoComplete="off"
            placeholder="Enter your 12 or 24-word recovery phrase, separated by spaces"
            className="w-full resize-none rounded-xl border border-white/10 bg-neutral-950 p-4 font-mono text-sm text-neutral-100 outline-none placeholder:text-neutral-600 focus:border-white/30"
          />
          <div className="flex items-center justify-between">
            <span
              className={`text-xs ${
                wordCount === 0 ? "text-neutral-500" : valid ? "text-emerald-400" : "text-amber-400"
              }`}
            >
              {wordCount === 0
                ? "Your phrase never leaves this browser."
                : valid
                  ? "✓ Valid recovery phrase"
                  : `${wordCount} word${wordCount === 1 ? "" : "s"} · not a valid phrase yet`}
            </span>
            <Button type="submit" variant="primary" disabled={!valid}>
              <KeyRound className="size-4" /> Import
            </Button>
          </div>
        </form>
      )}
    </div>
  );
}

function PhraseView({ mnemonic, onReset }) {
  const [revealed, setRevealed] = useState(false);
  const [confirmOpen, setConfirmOpen] = useState(false);
  const words = mnemonic.split(" ");

  const download = () => {
    const blob = new Blob([`${mnemonic}\n`], { type: "text/plain" });
    const url = URL.createObjectURL(blob);
    const a = Object.assign(document.createElement("a"), {
      href: url,
      download: "es-wallet-recovery-phrase.txt",
    });
    a.click();
    URL.revokeObjectURL(url);
  };

  return (
    <div>
      <div className="relative">
        <ol
          className={`grid grid-cols-2 gap-2 sm:grid-cols-3 md:grid-cols-4 transition-[filter] duration-300 ${
            revealed ? "" : "pointer-events-none blur-md select-none"
          }`}
        >
          {words.map((word, i) => (
            <li
              key={i}
              className="flex items-center gap-3 rounded-lg border border-white/5 bg-white/[0.03] px-3 py-2.5 font-mono text-sm"
            >
              <span className="w-5 text-right text-xs text-neutral-500">{i + 1}</span>
              {word}
            </li>
          ))}
        </ol>
        {!revealed && (
          <button
            onClick={() => setRevealed(true)}
            className="absolute inset-0 flex flex-col items-center justify-center gap-2 rounded-xl text-sm text-neutral-300 hover:text-white"
          >
            <Eye className="size-5" />
            Click to reveal your recovery phrase
            <span className="text-xs text-neutral-500">Make sure nobody is looking at your screen</span>
          </button>
        )}
      </div>

      <div className="mt-5 flex flex-wrap items-center gap-2">
        <Button size="sm" onClick={() => setRevealed((r) => !r)}>
          {revealed ? <EyeOff className="size-4" /> : <Eye className="size-4" />}
          {revealed ? "Hide" : "Reveal"}
        </Button>
        <Button size="sm" onClick={() => copyToClipboard(mnemonic, "Recovery phrase copied")}>
          <Copy className="size-4" /> Copy
        </Button>
        <Button size="sm" onClick={download}>
          <Download className="size-4" /> Download
        </Button>
        <ConfirmDialog
          open={confirmOpen}
          onOpenChange={setConfirmOpen}
          trigger={
            <Button size="sm" variant="danger" className="sm:ml-auto">
              <RotateCcw className="size-4" /> Start over
            </Button>
          }
          title="Forget this recovery phrase?"
          description="This deletes the encrypted phrase and every wallet derived from it from this browser. Make sure you've backed it up — there is no way to recover it."
          confirmLabel="Forget phrase"
          onConfirm={onReset}
        />
      </div>
    </div>
  );
}

const DESCRIPTIONS = {
  setup: "Generate a new BIP-39 phrase, or import one you already have.",
  password: "Protect your phrase with a password before it's saved.",
  phrase: "Every wallet below is derived from this phrase. Anyone who has it controls the funds.",
};

/**
 * Step 1. Shows one of three views:
 * - setup: create or import a phrase (no phrase yet)
 * - password: choose the password that encrypts `pendingMnemonic`
 * - phrase: reveal / back up the saved `mnemonic`
 */
export default function SecretPhrase({
  mnemonic,
  pendingMnemonic,
  migrating,
  onMnemonic,
  onCreatePassword,
  onCancelPending,
  onReset,
}) {
  const view = mnemonic ? "phrase" : pendingMnemonic ? "password" : "setup";

  return (
    <section className="rounded-2xl border border-white/10 bg-neutral-900/60 p-5 sm:p-7">
      <div className="mb-6 flex items-start gap-4">
        <span className="flex size-8 shrink-0 items-center justify-center rounded-full bg-white/10 text-sm font-semibold">
          1
        </span>
        <div>
          <h2 className="text-lg font-semibold">{view === "password" ? "Set a password" : "Recovery phrase"}</h2>
          <p className="text-sm text-neutral-400">{DESCRIPTIONS[view]}</p>
        </div>
      </div>

      <AnimatePresence mode="wait" initial={false}>
        <motion.div
          key={view}
          initial={{ opacity: 0, y: 8 }}
          animate={{ opacity: 1, y: 0 }}
          exit={{ opacity: 0, y: -8 }}
          transition={{ duration: 0.2 }}
        >
          {view === "phrase" && <PhraseView mnemonic={mnemonic} onReset={onReset} />}
          {view === "password" && (
            <CreatePassword onCreate={onCreatePassword} onBack={migrating ? undefined : onCancelPending} migrating={migrating} />
          )}
          {view === "setup" && <SetupView onMnemonic={onMnemonic} />}
        </motion.div>
      </AnimatePresence>
    </section>
  );
}
