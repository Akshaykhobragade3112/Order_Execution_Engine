import { Worker } from 'bullmq';
import { redisConnection } from '../../config/redis';
import { emitOrderEvent } from '../../utils/orderEmitter';
import { markOrderFailed } from './order.model';
import { setActiveOrder } from './order.state';

export function registerOrderWorkerEvents(worker: Worker) {
  worker.on('failed', async (job, err) => {
    if (!job) return;

    const { orderId } = job.data;

    // persist failure
    await markOrderFailed(orderId, err.message);

    // update redis
    await setActiveOrder(orderId, {
      status: 'failed',
      error: err.message
    });

    // emit websocket event
    emitOrderEvent(orderId, 'failed', {
      error: err.message
    });
  });
}
