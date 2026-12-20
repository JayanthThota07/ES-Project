/** Small inline chain marks so wallets are recognisable at a glance. */
export default function ChainIcon({ chain, className = "size-5" }) {
  if (chain === "solana") {
    return (
      <svg viewBox="0 0 24 24" className={className} aria-label="Solana">
        <defs>
          <linearGradient id="sol-grad" x1="0" y1="24" x2="24" y2="0" gradientUnits="userSpaceOnUse">
            <stop stopColor="#9945FF" />
            <stop offset="1" stopColor="#14F195" />
          </linearGradient>
        </defs>
        <g fill="url(#sol-grad)">
          <path d="M5.2 16.4a.7.7 0 0 1 .5-.2h16.1c.3 0 .5.4.2.6l-3.2 3.2a.7.7 0 0 1-.5.2H2.2c-.3 0-.5-.4-.2-.6z" />
          <path d="M5.2 4.2a.7.7 0 0 1 .5-.2h16.1c.3 0 .5.4.2.6l-3.2 3.2a.7.7 0 0 1-.5.2H2.2c-.3 0-.5-.4-.2-.6z" />
          <path d="M18.8 10.3a.7.7 0 0 0-.5-.2H2.2c-.3 0-.5.4-.2.6l3.2 3.2c.1.1.3.2.5.2h16.1c.3 0 .5-.4.2-.6z" />
        </g>
      </svg>
    );
  }

  return (
    <svg viewBox="0 0 24 24" className={className} aria-label="Ethereum">
      <g fill="#627EEA">
        <path d="M12 2 5.5 12.3 12 16.1l6.5-3.8z" opacity=".9" />
        <path d="M12 17.3 5.5 13.5 12 22l6.5-8.5z" opacity=".65" />
      </g>
    </svg>
  );
}
