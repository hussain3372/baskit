export const orderQueryKeys = {
  all: ['orders'] as const,
  userOrders: () => [...orderQueryKeys.all, 'user'] as const,
  userOrderDetail: (orderId: string) => [...orderQueryKeys.userOrders(), 'detail', orderId] as const,
  trackOrder: (orderNumber: string, email: string) => [...orderQueryKeys.all, 'track', orderNumber, email] as const,
}
