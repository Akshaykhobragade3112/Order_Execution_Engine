export async function executeMockSwap() {
  await sleep(2500);
  return {
    txHash: `0xMOCK_${Math.random().toString(16).slice(2)}`,
    executedPrice: 23 + Math.random()
  };
}

const sleep = (ms: number) => new Promise(r => setTimeout(r, ms));
