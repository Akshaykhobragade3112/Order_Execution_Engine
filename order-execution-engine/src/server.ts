import Fastify from 'fastify';
import websocket from '@fastify/websocket';
import { orderRoutes } from './modules/orders/order.controller';

export async function buildServer() {
  const app = Fastify({
    logger: true
  });

  await app.register(websocket);
  await app.register(orderRoutes, { prefix: '/api/orders' });

  return app;
}
