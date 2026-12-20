# ES Wallet

**One recovery phrase, every account.** ES Wallet is a fully client-side HD wallet generator for **E**thereum and **S**olana. It creates a BIP-39 recovery phrase (or imports yours) and derives as many Solana and Ethereum accounts from it as you want. The addresses match the ones Phantom and MetaMask show for the same phrase.

![ES Wallet screenshot](docs/screenshot.webp)

> ⚠️ **Educational project.** The phrase is encrypted with your password, but the code hasn't been audited, and balances and transfers use test networks only. Don't use phrases generated here to hold real funds.

## Features

- **Create or import** a 12 or 24-word BIP-39 recovery phrase, with live validation (word count + checksum)
- **Hierarchical deterministic accounts**: derive unlimited accounts per chain from one phrase
- **Wallet-compatible derivation paths**
  - Solana: `m/44'/501'/{account}'/0'` (Phantom, Solflare, Backpack)
  - Ethereum: `m/44'/60'/0'/0/{account}` (MetaMask, Ledger Live)
- **Password-encrypted vault**: the phrase and wallets are encrypted with AES-256-GCM using a key derived from your password (PBKDF2-SHA256, 600,000 iterations), with a lock button and auto-lock after 15 minutes of inactivity
- **Live testnet balances and transfers** on Solana devnet and Ethereum Sepolia, with links to each network's faucet
- **Hand-built Solana transactions**: transfers are serialized and signed directly against the wire format (no `@solana/web3.js` in the bundle), and tests check them byte-for-byte against web3.js
- **Privacy by default**: the phrase is blurred and private keys are masked until you reveal them
- One-click copy, phrase download, and block-explorer links (Solana Explorer / Etherscan, testnet)
- Confirmation dialogs before destructive actions
- Responsive, dark UI with subtle motion

## Tech stack

| Area      | Tools                                                       |
| --------- | ----------------------------------------------------------- |
| UI        | React 19, Tailwind CSS 4, Framer Motion, Radix UI, Lucide   |
| Crypto    | Web Crypto (PBKDF2, AES-GCM), ethers v6 (BIP-39, BIP-32, secp256k1, HMAC), tweetnacl (ed25519), bs58; SLIP-10 implemented in-house |
| Network   | Solana JSON-RPC (devnet) over `fetch`, ethers `JsonRpcProvider` (Sepolia) |
| Tooling   | Vite 6, Vitest, Testing Library, ESLint, GitHub Actions     |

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
| `npm test`        | Run unit and component tests        |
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

All the derivation logic is in [`src/lib/wallet.js`](src/lib/wallet.js), kept as pure functions so it's easy to test. SLIP-10 is about 25 lines on top of ethers' HMAC-SHA512, which removes the need for Node.js polyfills in the browser.

### Security model

```
password ──PBKDF2-SHA256 (600k, random salt)──▶ AES-256 key (non-extractable, memory only)
{ phrase, wallets } ──AES-GCM (random IV per save)──▶ localStorage["es-wallet:vault"]
```

Only the encrypted vault is written to storage. Locking (manually or after 15 idle minutes) drops the key and the decrypted data from memory. AES-GCM is authenticated, so a wrong password or tampered data is rejected instead of decrypting to garbage. Data saved by the old unencrypted version is migrated the first time you set a password, and the plain-text copy is deleted.

### Tests

| File | What it checks |
| ---- | -------------- |
| [`wallet.test.js`](src/lib/wallet.test.js) | Official **BIP-39** (Trezor) and **SLIP-10** ed25519 test vectors, Phantom/MetaMask/Hardhat addresses, address validation |
| [`solanaTx.test.js`](src/lib/solanaTx.test.js) | The hand-built transfer is byte-for-byte identical to `@solana/web3.js` output (message and signed transaction) |
| [`vault.test.js`](src/lib/vault.test.js) | Encrypt/decrypt round trip, wrong password, tamper detection, fresh IV per write |
| [`transfer.test.js`](src/lib/transfer.test.js) | Send-form validation (addresses, amounts, decimals, balance) |
| [`App.test.jsx`](src/App.test.jsx) and component tests | Full flow in jsdom: generate → set password → add wallet → lock → unlock, phrase import validation, migrating old data, send dialog |

### Project structure

```
src/
├── App.jsx                      # Layout and top-level flow (locked / setup / unlocked)
├── components/
│   ├── layout/                  # Navbar (with Lock button), Footer
│   ├── phrase/SecretPhrase.jsx  # Step 1: create / import → set password → reveal / back up
│   ├── vault/                   # CreatePassword, UnlockScreen
│   ├── wallets/                 # WalletManager, WalletCard, WalletBalance, SendDialog, ChainIcon
│   └── ui/                      # Button, Modal, ConfirmDialog, TextField, Toaster
├── lib/
│   ├── wallet.js                # Chain config, BIP-39 / SLIP-10 / BIP-32 derivation
│   ├── vault.js                 # PBKDF2 + AES-GCM encryption (Web Crypto)
│   ├── useVault.js              # React hook: lock / unlock / persist / auto-lock / migration
│   ├── solanaTx.js              # Solana transfer serialization and signing
│   ├── network.js               # Devnet / Sepolia RPC (loaded on demand)
│   ├── transfer.js              # Send-form validation
│   └── clipboard.js, loadNetwork.js
└── test/setup.js                # Vitest + Testing Library setup
```

## Deployment

A GitHub Actions workflow ([`.github/workflows/deploy.yml`](.github/workflows/deploy.yml)) builds the app and publishes it to **GitHub Pages** on every push to `master`. To turn it on, go to **Settings → Pages → Build and deployment** in the repo and set **Source** to **GitHub Actions**.

## Author

Built by **Jayanth**.
