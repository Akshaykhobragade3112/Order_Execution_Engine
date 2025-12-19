import { Worker } from 'bullmq';
import { redisConnection } from '../../config/redis';
import { emitOrderEvent } from '../../utils/orderEmitter';
import { routeOrder } from '../../dex/dex.router';
import { executeMockSwap } from '../../dex/dex.executor';
import { markOrderSuccess } from './order.model';
import { setActiveOrder } from './order.state';
import { registerOrderWorkerEvents } from './order.worker.events';


const worker = new Worker(
  'order-queue',
  async job => {
    const { orderId } = job.data;

    try {
      // pending
      await setActiveOrder(orderId, { status: 'pending' });
      emitOrderEvent(orderId, 'pending');

      // routing
      await setActiveOrder(orderId, { status: 'routing' });
      const route = await routeOrder();
      emitOrderEvent(orderId, 'routing', route);

      // building
      await setActiveOrder(orderId, { status: 'building' });
      emitOrderEvent(orderId, 'building');

      // submitted
      const exec = await executeMockSwap();
      await setActiveOrder(orderId, { status: 'submitted' });
      emitOrderEvent(orderId, 'submitted');

      // confirmed
      await markOrderSuccess(
        orderId,
        route.selectedDex,
        exec.executedPrice,
        exec.txHash
      );

      await setActiveOrder(orderId, {
        status: 'confirmed',
        dex: route.selectedDex,
        executedPrice: exec.executedPrice,
        txHash: exec.txHash
      });

      emitOrderEvent(orderId, 'confirmed', {
        dex: route.selectedDex,
        executedPrice: exec.executedPrice,
        txHash: exec.txHash
      });
    } catch (err) {
      
      throw err;
    }
  },
  {
    connection: redisConnection,
    concurrency: 10
  }
);

registerOrderWorkerEvents(worker);
