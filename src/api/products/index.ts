import { apiClient } from "../core/apiClient";
import {
  ApiMessageResponse,
  CreateCategoryPayload,
  CreateConfiguredProductPayload,
  CreateProductFullPayload,
  CreateProductPayload,
  CreateProductTypePayload,
  GetProductsQuery,
  UpdateProductFullPayload,
  UpdateProductStatusPayload,
  UpdateProductTypePayload,
} from "./types";

export class ProductApi {
  private adminBaseEndpoint = "/api/admin";
  private userBaseEndpoint = "/api";

  async getAdminProducts<TResponse = unknown>(
    params?: GetProductsQuery
  ): Promise<TResponse> {
    return apiClient.get<TResponse>(
      `${this.adminBaseEndpoint}/products`,
      params as Record<string, any>
    );
  }

	async getAdminProductById<TResponse = unknown>(id: string): Promise<TResponse> {
		return apiClient.get<TResponse>(`${this.adminBaseEndpoint}/products/${id}`);
	}

	async createProduct<TResponse = unknown>(payload: CreateProductPayload): Promise<TResponse> {
		const mediaWithBase64 = await Promise.all(
			payload.media.map(async (mediaItem, index) => {
				const base64 = await new Promise<string>((resolve, reject) => {
					const reader = new FileReader();
					reader.onload = () => resolve(reader.result as string);
					reader.onerror = reject;
					reader.readAsDataURL(mediaItem.image as File);
				});
				return {
					image: base64,
					is_primary: index === 0,
					sort_order: index,
				};
			})
		);

		const jsonPayload = {
			product: payload.product,
			category_ids: payload.category_ids,
			items: payload.items,
			...(mediaWithBase64.length > 0 ? { media: mediaWithBase64 } : {}),
		};

		const baseUrl = process.env.NEXT_PUBLIC_API_URL || 'http://127.0.0.1:8000';
		const token = typeof window !== 'undefined' ? localStorage.getItem('accessToken') : null;

		const response = await fetch(`${baseUrl}${this.adminBaseEndpoint}/products/simple`, {
			method: 'POST',
			headers: {
				'Content-Type': 'application/json',
				'Accept': 'application/json',
				...(token ? { Authorization: `Bearer ${token}` } : {}),
			},
			credentials: 'include',
			body: JSON.stringify(jsonPayload),
		});

		const text = await response.text();
		const data = text ? JSON.parse(text) : null;

		if (!response.ok) {
			throw new Error(data?.message || 'Failed to create product');
		}

		return data as TResponse;
	}

	async updateProduct<TResponse = unknown>(
		id: string,
		payload: CreateProductPayload
	): Promise<TResponse> {
		const mediaWithBase64 = await Promise.all(
			payload.media.map(async (mediaItem, index) => {
				const base64 = await new Promise<string>((resolve, reject) => {
					const reader = new FileReader();
					reader.onload = () => resolve(reader.result as string);
					reader.onerror = reject;
					reader.readAsDataURL(mediaItem.image as File);
				});
				return {
					image: base64,
					is_primary: index === 0,
					sort_order: index,
				};
			})
		);

		const jsonPayload = {
			product: payload.product,
			category_ids: payload.category_ids,
			items: payload.items,
			...(mediaWithBase64.length > 0 ? { media: mediaWithBase64 } : {}),
		};

		const baseUrl = process.env.NEXT_PUBLIC_API_URL || 'http://127.0.0.1:8000';
		const token = typeof window !== 'undefined' ? localStorage.getItem('accessToken') : null;

		const response = await fetch(`${baseUrl}${this.adminBaseEndpoint}/products/${id}`, {
			method: 'PUT',
			headers: {
				'Content-Type': 'application/json',
				'Accept': 'application/json',
				...(token ? { Authorization: `Bearer ${token}` } : {}),
			},
			credentials: 'include',
			body: JSON.stringify(jsonPayload),
		});

		const text = await response.text();
		const data = text ? JSON.parse(text) : null;

		if (!response.ok) {
			throw new Error(data?.message || 'Failed to update product');
		}

		return data as TResponse;
	}

	async deleteProduct<TResponse = ApiMessageResponse>(id: string): Promise<TResponse> {
		return apiClient.delete<TResponse>(`${this.adminBaseEndpoint}/products/${id}`);
	}

	async updateProductStatus<TResponse = unknown>(
		productId: string,
		payload: UpdateProductStatusPayload
	): Promise<TResponse> {
		return apiClient.put<TResponse>(`${this.adminBaseEndpoint}/products/${productId}`, payload);
	}

	async createProductFull<TResponse = unknown>(payload: CreateConfiguredProductPayload): Promise<TResponse> {
		return apiClient.post<TResponse>(`${this.adminBaseEndpoint}/products/simple`, payload);
	}

	async updateProductFull<TResponse = unknown>(
		id: string,
		payload: CreateConfiguredProductPayload
	): Promise<TResponse> {
		const baseUrl = (process.env.NEXT_PUBLIC_API_URL || 'http://127.0.0.1:8000/api').replace(/\/api$/, '');
		const token = typeof window !== 'undefined' ? localStorage.getItem('accessToken') : null;
		const hasNewFile = (payload.media || []).some((m: any) => m.file instanceof File);

		if (hasNewFile) {
			const formData = new FormData();
			if (payload.product) {
				Object.entries(payload.product).forEach(([key, value]) => {
					if (value !== undefined && value !== null) {
						formData.append(`product[${key}]`, String(value));
					}
				});
			}
			(payload.product_style_ids || []).forEach((sid) => formData.append('product_style_ids[]', sid));
			(payload.category_ids || []).forEach((cid) => formData.append('category_ids[]', cid));
			(payload.media || []).forEach((mediaItem: any, index: number) => {
				if (mediaItem.id) formData.append(`media[${index}][id]`, mediaItem.id);
				if (mediaItem.file instanceof File) {
					formData.append(`media[${index}][file]`, mediaItem.file);
				} else if (mediaItem.image) {
					formData.append(`media[${index}][image]`, mediaItem.image);
				}
				formData.append(`media[${index}][alt_text]`, mediaItem.alt_text || '');
				formData.append(`media[${index}][is_primary]`, String(mediaItem.is_primary ?? false));
				formData.append(`media[${index}][type]`, mediaItem.type || 'other');
				formData.append(`media[${index}][sort_order]`, String(mediaItem.sort_order ?? index));
			});
			(payload.sizes || []).forEach((size: any, index: number) => {
				formData.append(`sizes[${index}]`, JSON.stringify(size));
			});
			const uploadRes = await fetch(`${baseUrl}${this.adminBaseEndpoint}/products/simple/${id}/upload`, {
				method: 'POST',
				headers: { 'Accept': 'application/json', ...(token ? { Authorization: `Bearer ${token}` } : {}) },
				credentials: 'include',
				body: formData,
			});
			const uploadText = await uploadRes.text();
			const uploadData = uploadText ? JSON.parse(uploadText) : null;
			if (!uploadRes.ok) throw new Error(uploadData?.message || 'Failed to update product');
			return uploadData as TResponse;
		}

		const jsonPayload = {
			...payload,
			media: (payload.media || []).map((m: any) => ({
				...(m.id ? { id: m.id } : {}),
				image: m.image,
				alt_text: m.alt_text,
				is_primary: m.is_primary,
				type: m.type,
				sort_order: m.sort_order,
			})),
		};
		const jsonRes = await fetch(`${baseUrl}${this.adminBaseEndpoint}/products/simple/${id}`, {
			method: 'POST',
			headers: { 'Content-Type': 'application/json', 'Accept': 'application/json', ...(token ? { Authorization: `Bearer ${token}` } : {}) },
			credentials: 'include',
			body: JSON.stringify(jsonPayload),
		});
		const jsonText = await jsonRes.text();
		const jsonData = jsonText ? JSON.parse(jsonText) : null;
		if (!jsonRes.ok) throw new Error(jsonData?.message || 'Failed to update product');
		return jsonData as TResponse;
	}

    // Category Api's

    async createCategory<TResponse = unknown>(payload: CreateCategoryPayload): Promise<TResponse> {
		return apiClient.post<TResponse>(`${this.adminBaseEndpoint}/categories`, payload);
	}
  
	async editCategory<TResponse = unknown>(id: string, payload: CreateCategoryPayload): Promise<TResponse> {
		return apiClient.put<TResponse>(`${this.adminBaseEndpoint}/categories/${id}`, payload);
	}
	
	async deleteCategory<TResponse = unknown>(id: string): Promise<TResponse> {
		return apiClient.delete<TResponse>(`${this.adminBaseEndpoint}/categories/${id}`);
	}

    async getCategory<TResponse = unknown>(params?: GetProductsQuery): Promise<TResponse> {
		return apiClient.get<TResponse>(`${this.adminBaseEndpoint}/categories`, params as Record<string, any>);
	}

	async getCategoryById<TResponse = unknown>(id: string): Promise<TResponse> {
		return apiClient.get<TResponse>(`${this.adminBaseEndpoint}/categories/${id}`);
	}

	// Customer: Products
	async getProducts<TResponse = unknown>(params?: GetProductsQuery): Promise<TResponse> {
		return apiClient.get<TResponse>(`${this.userBaseEndpoint}/products`, params as Record<string, any>);
	}

	async getProductDetails<TResponse = unknown>(id: string): Promise<TResponse> {
		return apiClient.get<TResponse>(`${this.userBaseEndpoint}/products/${id}`);
	}

	// Admin: Product Types
	async getProductTypes<TResponse = unknown>(params?: GetProductsQuery): Promise<TResponse> {
		return apiClient.get<TResponse>(`${this.adminBaseEndpoint}/product-types`, params as Record<string, any>);
	}

	async getProductStyles<TResponse = unknown>(id: string): Promise<TResponse> {
		return apiClient.get<TResponse>(`${this.adminBaseEndpoint}/product-types/${id}/styles`);
	}

	async getProductTypeById<TResponse = unknown>(id: string): Promise<TResponse> {
		return apiClient.get<TResponse>(`${this.adminBaseEndpoint}/product-types/${id}`);
	}

	async createProductType<TResponse = unknown>(
		payload: CreateProductTypePayload
	): Promise<TResponse> {
		return apiClient.post<TResponse>(`${this.adminBaseEndpoint}/product-types`, payload);
	}

	async updateProductType<TResponse = unknown>(
		id: string,
		payload: UpdateProductTypePayload
	): Promise<TResponse> {
		return apiClient.put<TResponse>(`${this.adminBaseEndpoint}/product-types/${id}`, payload);
	}

	async deleteProductType<TResponse = ApiMessageResponse>(id: string): Promise<TResponse> {
		return apiClient.delete<TResponse>(`${this.adminBaseEndpoint}/product-types/${id}`);
	}
	
}

export const productApi = new ProductApi();