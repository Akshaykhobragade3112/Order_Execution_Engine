import { pgPool } from '../../config/postgres.js';

export async function createOrder(order: any) {
  await pgPool.query(
    `INSERT INTO orders (id,status,token_in,token_out,amount,slippage)
     VALUES ($1,'pending',$2,$3,$4,$5)`,
    [order.id, order.tokenIn, order.tokenOut, order.amount, order.slippage]
  );
}

export async function markOrderSuccess(id: string, dex: string, price: number, tx: string) {
  await pgPool.query(
    `UPDATE orders SET status='confirmed', dex_used=$2, executed_price=$3, tx_hash=$4 WHERE id=$1`,
    [id, dex, price, tx]
  );
}

export async function markOrderFailed(id: string, error: string) {
  await pgPool.query(
    `UPDATE orders SET status='failed', error=$1 WHERE id=$2`,
    [error, id]
  );
}
