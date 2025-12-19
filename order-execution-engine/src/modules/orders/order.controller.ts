import { v4 as uuid } from 'uuid';
import { orderQueue } from './order.queue';
import { createOrder } from './order.model';
import { registerSocket, removeSocket } from '../../utils/websocket';
import { redisConnection } from '../../config/redis';

export async function orderRoutes(app: any) {

  // POST → create order
  app.post('/execute', async (req: any, reply: any) => {
    const { tokenIn, tokenOut, amount, slippage } = req.body;

    if (!tokenIn || !tokenOut || amount <= 0) {
      return reply.status(400).send({ error: 'Invalid payload' });
    }

    const orderId = uuid();

    await createOrder({
      id: orderId,
      tokenIn,
      tokenOut,
      amount,
      slippage
    });

    await orderQueue.add('execute', {
      orderId,
      payload: { tokenIn, tokenOut, amount, slippage }
    });

    return reply.send({
      orderId,
      status: 'pending',
      ws: `/api/orders/execute?orderId=${orderId}`
    });
  });

  // GET → WebSocket
  app.get(
    '/execute',
    { websocket: true },
    async (connection: any, req: any) => {
      const { orderId } = req.query;

      if (!orderId) {
        connection.close();
        return;
      }

      // Fastify websocket: connection IS the socket
      registerSocket(orderId, connection);

      // 🔑 Replay last known state (if exists)
      const state = await redisConnection.get(`order:active:${orderId}`);
      if (state) {
        const parsed = JSON.parse(state);

        connection.send(
          JSON.stringify({
            orderId,
            status: parsed.status,
            timestamp: new Date().toISOString(),
            data: parsed
          })
        );
      }

      connection.on('close', () => {
        removeSocket(orderId);
      });
    }
  );
}
