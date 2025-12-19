import type { DexQuote } from './dex.types.js';

export async function getMeteoraQuote(): Promise<DexQuote> {
  await sleep(300);
  return {
    dex: 'meteora',
    price: 23 * (0.97 + Math.random() * 0.05),
    fee: 0.002
  };
}

const sleep = (ms: number) => new Promise(r => setTimeout(r, ms));
