import { redisConnection } from '../../config/redis';

const ACTIVE_TTL_SECONDS = 60 * 15; // 15 minutes

export async function setActiveOrder(orderId: string, data: any) {
  await redisConnection.set(
    `order:active:${orderId}`,
    JSON.stringify(data),
    'EX',
    ACTIVE_TTL_SECONDS
  );
}
