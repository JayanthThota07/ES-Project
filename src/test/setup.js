import { afterEach } from "vitest";
import { cleanup } from "@testing-library/react";
import { MotionGlobalConfig } from "framer-motion";

// Vitest's jsdom environment exposes jsdom's own Uint8Array, so bytes from Node (Buffer, hashes,
// TextEncoder) fail ethers' `instanceof Uint8Array` checks. Restore Node's constructor.
// Real browsers have a single realm and aren't affected.
const NodeUint8Array = Object.getPrototypeOf(Buffer.prototype).constructor;
if (globalThis.Uint8Array !== NodeUint8Array) globalThis.Uint8Array = NodeUint8Array;

// Skip Framer Motion animations so component tests don't wait on exit transitions.
MotionGlobalConfig.skipAnimations = true;

// Unmount rendered components and clear storage between tests.
afterEach(() => {
  cleanup();
  globalThis.localStorage?.clear();
});
