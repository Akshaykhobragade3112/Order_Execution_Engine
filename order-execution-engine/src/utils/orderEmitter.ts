import { getSocket } from './websocket';

export function emitOrderEvent(
  orderId: string,
  status: string,
  data: any = {}
) {
  const socket = getSocket(orderId);
  if (!socket) return;

  socket.send(
    JSON.stringify({
      orderId,
      status,
      timestamp: new Date().toISOString(),
      data
    })
  );
}
