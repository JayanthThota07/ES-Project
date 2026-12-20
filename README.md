# ES Wallet

**One recovery phrase, every account.** ES Wallet is a fully client-side HD wallet generator for **E**thereum and **S**olana. It creates a BIP-39 recovery phrase (or imports yours) and derives as many Solana and Ethereum accounts from it as you want. The addresses match the ones Phantom and MetaMask show for the same phrase.

![ES Wallet screenshot](docs/screenshot.webp)

> ⚠️ **Educational project.** Keys are stored unencrypted in your browser's `localStorage`. Don't use phrases generated here to hold real funds.

## Features

- **Create or import** a 12 or 24-word BIP-39 recovery phrase, with live validation (word count + checksum)
- **Hierarchical deterministic accounts**: derive unlimited accounts per chain from one phrase
- **Wallet-compatible derivation paths**
  - Solana: `m/44'/501'/{account}'/0'` (Phantom, Solflare, Backpack)
  - Ethereum: `m/44'/60'/0'/0/{account}` (MetaMask, Ledger Live)
- **Privacy by default**: the phrase is blurred and private keys are masked until you reveal them
- One-click copy, phrase download, and block-explorer links (Solscan / Etherscan)
- Confirmation dialogs before destructive actions
- Persists to `localStorage`, so wallets survive a page reload
- Responsive, dark UI with subtle motion

## Tech stack

| Area      | Tools                                                       |
| --------- | ----------------------------------------------------------- |
| UI        | React 19, Tailwind CSS 4, Framer Motion, Radix UI, Lucide   |
| Crypto    | ethers v6 (BIP-39, BIP-32, secp256k1), ed25519-hd-key (SLIP-10), tweetnacl (ed25519), bs58 |
| Tooling   | Vite 6, Vitest, ESLint                                      |

## Getting started

```bash
git clone https://github.com/JayanthThota07/ES-Project.git
cd ES-Project
npm install
npm run dev
```

Then open http://localhost:5173.

| Script            | What it does                        |
| ----------------- | ----------------------------------- |
| `npm run dev`     | Start the dev server with HMR       |
| `npm run build`   | Production build into `dist/`       |
| `npm run preview` | Serve the production build locally  |
| `npm test`        | Run the derivation unit tests       |
| `npm run lint`    | Lint the codebase                   |

## How it works

```
recovery phrase ──BIP-39──▶ 512-bit seed
                               │
          ┌────────────────────┴────────────────────┐
   SLIP-10 (ed25519)                         BIP-32 (secp256k1)
   m/44'/501'/i'/0'                          m/44'/60'/0'/0/i
          │                                          │
   tweetnacl keypair                          ethers HDNodeWallet
   base58 address + secret key                0x address + hex private key
```

All the derivation logic is in [`src/lib/wallet.js`](src/lib/wallet.js), kept as pure functions so it's easy to test. [`src/lib/wallet.test.js`](src/lib/wallet.test.js) checks it against the well-known Hardhat development mnemonic (`test test … junk`). For example, Ethereum account 0 must be `0xf39Fd6e51aad88F6F4ce6aB8827279cffFb92266`, the same address MetaMask gives.

### Project structure

```
src/
├── App.jsx                  # Layout, hero, app state (phrase + wallets)
├── components/
│   ├── SecretPhrase.jsx     # Step 1: create / import / reveal the phrase
│   ├── WalletManager.jsx    # Step 2: derive, list and manage wallets
│   ├── ChainIcon.jsx
│   ├── Navbar.jsx, Footer.jsx
│   └── ui/                  # Button, ConfirmDialog, Toaster
└── lib/
    ├── wallet.js            # Chain config + key derivation
    ├── wallet.test.js
    ├── useLocalStorage.js
    └── clipboard.js
```

## Deployment

A GitHub Actions workflow ([`.github/workflows/deploy.yml`](.github/workflows/deploy.yml)) builds the app and publishes it to **GitHub Pages** on every push to `master`. To turn it on, go to **Settings → Pages → Build and deployment** in the repo and set **Source** to **GitHub Actions**.

## Author

Built by **Jayanth**.
