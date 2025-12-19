import type { DexQuote } from './dex.types.js';

export async function getRaydiumQuote(): Promise<DexQuote> {
  await sleep(200);
  return {
    dex: 'raydium',
    price: 23 * (0.98 + Math.random() * 0.04),
    fee: 0.003
  };
}

const sleep = (ms: number) => new Promise(r => setTimeout(r, ms));
