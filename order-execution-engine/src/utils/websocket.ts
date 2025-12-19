const sockets = new Map<string, any>();

export function registerSocket(orderId: string, socket: any) {
  sockets.set(orderId, socket);
}

export function getSocket(orderId: string) {
  return sockets.get(orderId);
}

export function removeSocket(orderId: string) {
  sockets.delete(orderId);
}
