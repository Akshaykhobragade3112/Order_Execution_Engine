import { getRaydiumQuote } from './raydium.mock.js';
import { getMeteoraQuote } from './meteora.mock.js';

export async function routeOrder() {
  const [raydium, meteora] = await Promise.all([
    getRaydiumQuote(),
    getMeteoraQuote()
  ]);

  const raydiumEffective = raydium.price * (1 + raydium.fee);
  const meteoraEffective = meteora.price * (1 + meteora.fee);

  const selectedDex =
    meteoraEffective < raydiumEffective ? 'meteora' : 'raydium';

  console.log(
    `[ROUTER] Raydium=${raydiumEffective.toFixed(4)} | Meteora=${meteoraEffective.toFixed(4)} | Selected=${selectedDex}`
  );

  return { selectedDex, raydium, meteora };
}
