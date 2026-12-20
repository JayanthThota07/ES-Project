import { CHAINS, isValidAddress } from "./wallet";

/**
 * Validate a transfer form. Returns `{ to, amount, valid }` where `to` / `amount` are error
 * messages ("" when that field is fine or still empty).
 */
export function validateTransfer({ chain, from, to, amount, balance }) {
  const { name, decimals } = CHAINS[chain];
  const errors = { to: "", amount: "" };
  const recipient = to.trim();
  const value = amount.trim();

  if (recipient && !isValidAddress(chain, recipient)) errors.to = `Not a valid ${name} address`;
  else if (recipient && recipient.toLowerCase() === from.toLowerCase()) errors.to = "That's this wallet's own address";

  if (value) {
    if (!new RegExp(`^\\d+(\\.\\d{1,${decimals}})?$`).test(value) || Number(value) <= 0)
      errors.amount = "Enter a positive amount";
    else if (balance !== null && Number(value) > Number(balance)) errors.amount = "More than this wallet's balance";
  }

  return { ...errors, valid: Boolean(recipient && value && !errors.to && !errors.amount) };
}
