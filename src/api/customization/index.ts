import apiClient from '../core/apiClient'
import { QouteData } from './types'

export class Customization {
    private userBaseEndpoint = '/api'


    async getProductTypes<TResponse = unknown>(params?: Record<string, any>): Promise<TResponse> {
        return apiClient.get<TResponse>(`${this.userBaseEndpoint}/product-types`, params, {
            cache: {
                enabled: true,
                duration: 5000,
            },
        })
    }

    async getProductStyles<TResponse = unknown>(id: string): Promise<TResponse> {
        return apiClient.get<TResponse>(`${this.userBaseEndpoint}/product-types/${id}/styles`, undefined, {
            cache: {
                enabled: true,
                duration: 5000,
            },
        })
    }

    async getProductSize<TResponse = unknown>(id: string): Promise<TResponse> {
        return apiClient.get<TResponse>(`${this.userBaseEndpoint}/product-types/${id}/sizes?customization_enable=true`, undefined, {
            cache: {
                enabled: true,
                duration: 5000,
            },
        })
    }

    async getProductItems<TResponse = unknown>(): Promise<TResponse> {
        return apiClient.get<TResponse>(`${this.userBaseEndpoint}/catalog-items`, undefined, {
            cache: {
                enabled: true,
                duration: 5000,
            },
        })
    }

    async getProductSubTypes<TResponse = unknown>(id: string): Promise<TResponse> {
        return apiClient.get<TResponse>(`${this.userBaseEndpoint}/product-types/${id}/sub-types?customization_enable=true`, undefined, {
            cache: {
                enabled: true,
                duration: 5000,
            },
        })
    }

    async getProductStyle<TResponse = unknown>(id: string): Promise<TResponse> {
        return apiClient.get<TResponse>(`${this.userBaseEndpoint}/product-types/${id}/styles?customization_enable=true`, undefined, {
            cache: {
                enabled: true,
                duration: 5000,
            },
        })
    }

    async getCatalogItems<TResponse = unknown>(id: string): Promise<TResponse> {
        return apiClient.get<TResponse>(`${this.userBaseEndpoint}/product-sub-types/${id}/catalog-items`, undefined, {
            cache: {
                enabled: true,
                duration: 5000,
            },
        })
    }

    async getContainer<TResponse = unknown>(id: string): Promise<TResponse> {
        return apiClient.get<TResponse>(`${this.userBaseEndpoint}/product-types/${id}/containers`, undefined, {
            cache: {
                enabled: true,
                duration: 5000,
            },
        })
    }

    async bouquetQoute(data: QouteData): Promise<{ quote: number }> {
        const formData = new FormData()

        formData.append('delivery_type', data.delivery_type)
        formData.append('delivery_date', data.delivery_date)
        formData.append('delivery_time', data.delivery_time)
        formData.append('recipient_name', data.recipient_name)
        formData.append('recipient_phone', data.recipient_phone)
        formData.append('recipient_email', data.recipient_email)
        formData.append('recipient_address', data.recipient_address)
        formData.append('personal_message', data.personal_message)

        data.images.forEach((image) => {
            formData.append('images[]', image)
        })

        return apiClient.post<{ quote: number }>(`${this.userBaseEndpoint}/custom-bouquet-orders`, formData, {
            cache: {
                enabled: false,
                duration: 5000,
            },
        })
    }
}

export const customizationApi = new Customization();