// @vitest-environment jsdom
import { describe, expect, it, vi } from "vitest";
import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import App from "./App";

// Keep tests offline: the testnet module is replaced with a stub.
vi.mock("./lib/loadNetwork", () => ({
  loadNetwork: async () => ({
    getBalance: async () => "0",
    sendNative: vi.fn(),
  }),
}));

const DEV_MNEMONIC = "test test test test test test test test test test test junk";
const PASSWORD = "Correct-horse-9";

async function setPassword(user) {
  await user.type(await screen.findByLabelText("Password"), PASSWORD);
  await user.type(screen.getByLabelText("Confirm password"), PASSWORD);
  await user.click(screen.getByRole("button", { name: /encrypt & continue/i }));
  await screen.findByText(/click to reveal your recovery phrase/i, {}, { timeout: 5000 });
}

describe("App", () => {
  it("generates a phrase, encrypts it, and locks / unlocks with the password", async () => {
    const user = userEvent.setup();
    render(<App />);

    await user.click(screen.getByRole("button", { name: /generate phrase/i }));
    await setPassword(user);

    await user.click(screen.getByRole("button", { name: /add solana wallet/i }));
    expect(await screen.findByText("Solana · Account 1")).toBeTruthy();

    // Only the encrypted vault is persisted.
    expect(Object.keys(localStorage)).toEqual(["es-wallet:vault"]);
    expect(localStorage.getItem("es-wallet:vault")).not.toMatch(/mnemonic|privateKey/);

    await user.click(screen.getByRole("button", { name: "Lock" }));
    expect(screen.getByText("Wallet locked")).toBeTruthy();
    expect(screen.queryByText("Solana · Account 1")).toBeNull();

    await user.type(screen.getByLabelText("Password"), "wrong-password");
    await user.click(screen.getByRole("button", { name: "Unlock" }));
    expect(await screen.findByText("Incorrect password", {}, { timeout: 5000 })).toBeTruthy();

    await user.clear(screen.getByLabelText("Password"));
    await user.type(screen.getByLabelText("Password"), PASSWORD);
    await user.click(screen.getByRole("button", { name: "Unlock" }));
    expect(await screen.findByText("Solana · Account 1", {}, { timeout: 5000 })).toBeTruthy();
  }, 20_000);

  it("validates an imported phrase before accepting it", async () => {
    const user = userEvent.setup();
    render(<App />);

    await user.click(screen.getByRole("button", { name: /import existing/i }));
    const input = screen.getByPlaceholderText(/12 or 24-word recovery phrase/i);
    const importButton = screen.getByRole("button", { name: /^import$/i });

    await user.type(input, "test test test");
    expect(screen.getByText(/3 words · not a valid phrase yet/)).toBeTruthy();
    expect(importButton.disabled).toBe(true);

    await user.clear(input);
    await user.type(input, `  ${DEV_MNEMONIC.toUpperCase()} `);
    expect(screen.getByText(/valid recovery phrase/i)).toBeTruthy();
    await user.click(importButton);
    expect(await screen.findByText("Set a password")).toBeTruthy();
  });

  it("migrates a phrase saved by the old unencrypted version", async () => {
    localStorage.setItem("es-wallet:mnemonic", JSON.stringify(DEV_MNEMONIC));
    localStorage.setItem(
      "es-wallet:wallets",
      JSON.stringify([{ id: "1", chain: "ethereum", index: 0, path: "m/44'/60'/0'/0/0", address: "0xf39Fd6e51aad88F6F4ce6aB8827279cffFb92266", privateKey: "0x00" }])
    );
    const user = userEvent.setup();
    render(<App />);

    expect(screen.getByText(/stored without encryption/i)).toBeTruthy();
    await setPassword(user);

    expect(screen.getByText("Ethereum · Account 1")).toBeTruthy();
    expect(localStorage.getItem("es-wallet:mnemonic")).toBeNull();
    expect(localStorage.getItem("es-wallet:wallets")).toBeNull();
    expect(localStorage.getItem("es-wallet:vault")).toBeTruthy();
  }, 20_000);
});
