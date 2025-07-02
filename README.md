# ES Wallet

ES (`Ethereum`,`Solana`) Wallet is a React-based application for generating and managing cryptocurrency wallets for Solana and Ethereum. It allows users to generate new wallets or import them using a 12-word mnemonic phrase. The application includes features like secure key visibility toggling, wallet type selection, and clipboard functionality.

## Features

* Generate Wallet – Create a new Solana or Ethereum wallet.

* Import Wallet – Paste a 12-word recovery phrase to regenerate the wallet.

* Toggle Visibility – Show or hide private keys and mnemonics securely.

* Copy to Clipboard – Instantly copy public/private keys and mnemonic.

* Local Storage Support – Wallets are saved locally in your browser.
  
## Installation
1. Ensure you have Node.js and npm installed on your machine.  
2. Clone the repository or add the component to your existing React project.
3. Install the required dependencies.
   
   ```
   npm install
   ```
## Dependencies
   ```
   npm install tweetnacl bip39 ed25519-hd-key @solana/web3.js ethers sonner lucide-react
   ```
##  State Management
* `mnemonic`:	Stores the 12-word recovery phrase
* `wallets`:	List of generated wallet objects
* `pathType`:	Tracks which chain is selected: Solana (`501`) or Ethereum (`60`)
* `visiblePrivateKeys`:	Boolean array to toggle private key visibility

## How It Works
1. Generating a Wallet:
   * User enters or generates a valid 12-word mnemonic.

   * Based on the selected chain (`501` for Solana or `60` for Ethereum), the app:

   * Derives a wallet using `bip39`, `ed25519-hd-key`, and chain-specific logic.

   * Displays the public and private keys in the UI.

   * Saves the wallet in `localStorage`.
2. Importing a Wallet:
   * Enter an existing 12-word phrase.
   * Press "Add Wallet" to derive and display the matching keys.
3. Visibility Toggle:
   * Allows users to hide or reveal private keys and mnemonic for security.

4. Copy to Clipboard:
   * Click to copy public key, private key, or mnemonic using the native clipboard API with a toast notification.

## Preview

* Coming Soon!!


  
