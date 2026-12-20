// @vitest-environment jsdom
import { describe, expect, it, vi } from "vitest";
import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import SendDialog from "./SendDialog";

const sendNative = vi.fn().mockResolvedValue("0xabc");
vi.mock("../../lib/loadNetwork", () => ({ loadNetwork: async () => ({ sendNative }) }));

const wallet = {
  chain: "ethereum",
  index: 0,
  address: "0xf39Fd6e51aad88F6F4ce6aB8827279cffFb92266",
  privateKey: "0x01",
};

describe("SendDialog", () => {
  it("validates the form and sends the transfer", async () => {
    const user = userEvent.setup();
    const onSent = vi.fn();
    render(<SendDialog wallet={wallet} balance="1.0" onSent={onSent} />);

    await user.click(screen.getByRole("button", { name: "Send" }));
    const dialog = await screen.findByRole("dialog");
    const recipient = screen.getByLabelText("Recipient address");
    const amount = screen.getByLabelText("Amount (ETH)");

    await user.type(recipient, "0x1234");
    await user.type(amount, "5");
    expect(screen.getByText(/not a valid ethereum address/i)).toBeTruthy();
    expect(screen.getByText(/more than this wallet's balance/i)).toBeTruthy();

    await user.clear(recipient);
    await user.type(recipient, "0x70997970C51812dc3A010C7d01b50e0d17dc79C8");
    await user.clear(amount);
    await user.type(amount, "0.25");

    const submit = [...dialog.querySelectorAll("button[type=submit]")][0];
    expect(submit.disabled).toBe(false);
    await user.click(submit);

    expect(sendNative).toHaveBeenCalledWith(wallet, "0x70997970C51812dc3A010C7d01b50e0d17dc79C8", "0.25");
    expect(onSent).toHaveBeenCalledWith("0xabc");
  });
});
