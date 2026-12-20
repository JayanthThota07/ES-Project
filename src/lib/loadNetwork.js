/** Lazily load the testnet RPC module so it's split out of the initial bundle. */
let networkModule;
export const loadNetwork = () => (networkModule ??= import("./network"));
