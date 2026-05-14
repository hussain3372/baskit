import apiClient from "../core/apiClient";


export interface SyncFavouriteProductsRequest {
    user_id: string;
    product_ids: number[];
}


export interface SyncOrdersRequest {
    user_id: string;
    order_ids: number[];
}

export class SyncApi {
    // async syncFavuriteProducts(data: SyncFavuriteProductsRequest) {
    //     await apiClient.post('/api/favorites/bulk${productId}', data)
    // }
  async syncFavouriteProducts(data: SyncFavouriteProductsRequest) {
    // Send all requests in parallel instead of sequentially
    await Promise.all(
      data.product_ids.map((productId) =>
        apiClient.post(`/api/favorites/bulk/${productId}`, {
          user_id: data.user_id,
        })
      )
    );
  }
   
    async syncOrders(data: SyncOrdersRequest) {
        await apiClient.post('/api/orders/sync', data)
    }
}