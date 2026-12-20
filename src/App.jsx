import { useEffect } from "react";
import { ShieldAlert } from "lucide-react";
import Navbar from "./components/Navbar";
import Footer from "./components/Footer";
import SecretPhrase from "./components/SecretPhrase";
import WalletManager from "./components/WalletManager";
import Toaster from "./components/ui/Toaster";
import useLocalStorage from "./lib/useLocalStorage";

const FEATURES = ["BIP-39 phrases", "BIP-44 HD derivation", "Phantom & MetaMask compatible", "100% client-side"];

export default function App() {
  const [mnemonic, setMnemonic] = useLocalStorage("es-wallet:mnemonic", null);
  const [wallets, setWallets] = useLocalStorage("es-wallet:wallets", []);

  // Drop the pre-v1 storage format, which derived Ethereum keys incorrectly.
  useEffect(() => localStorage.removeItem("wallets"), []);

  const reset = () => {
    setMnemonic(null);
    setWallets([]);
  };

  return (
    <div className="relative flex min-h-screen flex-col overflow-x-hidden">
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-x-0 -top-40 -z-10 mx-auto h-[28rem] max-w-4xl bg-gradient-to-r from-sol-purple/25 via-eth/20 to-sol-green/20 blur-3xl"
      />
      <Toaster />
      <Navbar />

      <main className="mx-auto w-full max-w-5xl flex-1 px-4 pt-14 pb-20 sm:px-6">
        <div className="mb-12 text-center">
          <h1 className="text-4xl font-bold tracking-tight text-balance sm:text-5xl">
            One phrase.{" "}
            <span className="bg-gradient-to-r from-sol-purple via-eth to-sol-green bg-clip-text text-transparent">
              Every account.
            </span>
          </h1>
          <p className="mx-auto mt-4 max-w-xl text-neutral-400 text-pretty">
            Generate a recovery phrase and derive unlimited Solana and Ethereum wallets from it —
            right in your browser.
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
            <strong className="font-semibold">Educational project.</strong> Keys are stored unencrypted
            in this browser&apos;s local storage. Don&apos;t use phrases generated here to hold real funds.
          </p>
        </div>

        <div className="space-y-6">
          <SecretPhrase mnemonic={mnemonic} onMnemonic={setMnemonic} onReset={reset} />
          <WalletManager mnemonic={mnemonic} wallets={wallets} setWallets={setWallets} />
        </div>
      </main>

      <Footer />
    </div>
  );
}
