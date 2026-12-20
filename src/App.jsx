import { useState } from "react";
import { ShieldAlert } from "lucide-react";
import Navbar from "./components/layout/Navbar";
import Footer from "./components/layout/Footer";
import SecretPhrase from "./components/phrase/SecretPhrase";
import UnlockScreen from "./components/vault/UnlockScreen";
import WalletManager from "./components/wallets/WalletManager";
import Toaster from "./components/ui/Toaster";
import useVault from "./lib/useVault";

const FEATURES = [
  "BIP-39 phrases",
  "BIP-44 HD derivation",
  "AES-256 encrypted vault",
  "Devnet & Sepolia transfers",
  "100% client-side",
];

export default function App() {
  const vault = useVault();
  // A phrase that was just generated / imported (or found unencrypted) and still needs a password.
  const [pendingMnemonic, setPendingMnemonic] = useState(vault.legacyMnemonic);

  const createVault = async (password) => {
    await vault.create(password, pendingMnemonic);
    setPendingMnemonic(null);
  };

  const reset = () => {
    vault.forget();
    setPendingMnemonic(null);
  };

  return (
    <div className="relative flex min-h-screen flex-col overflow-x-hidden">
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-x-0 -top-40 -z-10 mx-auto h-[28rem] max-w-4xl bg-gradient-to-r from-sol-purple/25 via-eth/20 to-sol-green/20 blur-3xl"
      />
      <Toaster />
      <Navbar onLock={vault.status === "unlocked" ? vault.lock : undefined} />

      <main className="mx-auto w-full max-w-5xl flex-1 px-4 pt-14 pb-20 sm:px-6">
        <div className="mb-12 text-center">
          <h1 className="text-4xl font-bold tracking-tight text-balance sm:text-5xl">
            One phrase.{" "}
            <span className="bg-gradient-to-r from-sol-purple via-eth to-sol-green bg-clip-text text-transparent">
              Every account.
            </span>
          </h1>
          <p className="mx-auto mt-4 max-w-xl text-neutral-400 text-pretty">
            Generate a recovery phrase, derive unlimited Solana and Ethereum wallets from it, and try
            them out on testnet — right in your browser.
          </p>
          <ul className="mt-6 flex flex-wrap justify-center gap-2">
            {FEATURES.map((f) => (
              <li
                key={f}
                className="rounded-full border border-white/10 bg-white/5 px-3 py-1 text-xs text-neutral-300"
              >
                {f}
              </li>
            ))}
          </ul>
        </div>

        <div className="mb-6 flex gap-3 rounded-xl border border-amber-500/20 bg-amber-500/5 p-4 text-sm text-amber-200/90">
          <ShieldAlert className="mt-0.5 size-5 shrink-0 text-amber-400" />
          <p>
            <strong className="font-semibold">Educational project.</strong> Your phrase is encrypted with
            your password, but this code hasn&apos;t been audited. Balances and transfers use test
            networks only — don&apos;t use phrases generated here for real funds.
          </p>
        </div>

        {vault.status === "locked" ? (
          <UnlockScreen onUnlock={vault.unlock} onForget={reset} />
        ) : (
          <div className="space-y-6">
            <SecretPhrase
              mnemonic={vault.mnemonic}
              pendingMnemonic={pendingMnemonic}
              migrating={pendingMnemonic !== null && pendingMnemonic === vault.legacyMnemonic}
              onMnemonic={setPendingMnemonic}
              onCreatePassword={createVault}
              onCancelPending={() => setPendingMnemonic(null)}
              onReset={reset}
            />
            <WalletManager mnemonic={vault.mnemonic} wallets={vault.wallets} setWallets={vault.setWallets} />
          </div>
        )}
      </main>

      <Footer />
    </div>
  );
}
