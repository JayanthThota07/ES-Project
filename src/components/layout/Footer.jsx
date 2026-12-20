export default function Footer() {
  return (
    <footer className="mt-auto border-t border-white/5">
      <div className="mx-auto flex max-w-5xl flex-col items-center justify-between gap-2 px-4 py-6 text-sm text-neutral-500 sm:flex-row sm:px-6">
        <p>
          <span className="font-medium text-neutral-300">ES Wallet</span> · Built by{" "}
          <span className="font-medium text-neutral-300">Jayanth</span>
        </p>
        <p>React · Vite · Tailwind · Web Crypto · ethers · tweetnacl</p>
      </div>
    </footer>
  );
}
