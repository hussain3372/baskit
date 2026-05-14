import apiClient from "../core/apiClient";
import type {
  ApiProduct,
  ApiProductFilterCategory,
  ProductFiltersData,
  ProductFiltersResponse,
  UserProductsQueryParams,
  UserProductsResponse,
} from "./types";

const normalizeQueryParams = (
  queryParams?: UserProductsQueryParams
): UserProductsQueryParams => {
  const normalized: UserProductsQueryParams = {};

  if (!queryParams) {
    return normalized;
  }

  Object.entries(queryParams).forEach(([key, value]) => {
    if (value === undefined || value === null || value === "") {
      return;
    }

    (normalized as Record<string, unknown>)[key] = value;
  });

  return normalized;
};

export class UserProduct {
  private baseEndpoint = "/api";

  async getUserProducts(
    queryParams?: UserProductsQueryParams
  ): Promise<ApiProduct[]> {
    try {
      const normalizedParams = normalizeQueryParams(queryParams);
      const response = await apiClient.get<UserProductsResponse>(
        `${this.baseEndpoint}/products`,
        normalizedParams
      );
      

      const normalized = Array.isArray(response?.data) ? response.data : [];
      return normalized;
    } catch (error) {
      throw error;
    }
  }

  async getProductById(productId: string): Promise<ApiProduct> {
    try {
      const response = await apiClient.get<ApiProduct | { data: ApiProduct }>(
        `${this.baseEndpoint}/products/${productId}`
      );

      console.log('API response for product detail:', response);

      if (response && typeof response === "object" && "data" in response) {
        return (response as any).data;
      }

      return response as ApiProduct;
    } catch (error: any) {
      if (error?.statusCode === 404) {
        console.warn(`[API] Product not found by ID: "${productId}" (404)`);
        return null as any;
      }
      throw error;
    }
  }

  async getProductBySlug(slug: string): Promise<ApiProduct> {
    // Try direct slug endpoint first
    console.log(`[API] Trying direct slug endpoint for: "${slug}"`);
    try {
      const response = await apiClient.get<ApiProduct | { data: ApiProduct }>(
        `${this.baseEndpoint}/products/slug/${slug}`
      );

      if (response && typeof response === "object" && "data" in response) {
        return response.data;
      }
      return response as ApiProduct;
    } catch (error: any) {
      if (error?.statusCode !== 404) {
        throw error;
      }
      console.warn(`[API] Slug endpoint returned 404 for "${slug}", trying search fallback...`);
    }

    try {
      // Step 2: Search for the product to find its ID
      console.log(`[API] Searching for slug/name: "${slug}"`);
      const searchTerm = slug.replace(/-/g, ' ');
      const searchResponse = await apiClient.get<UserProductsResponse>(
        `${this.baseEndpoint}/products`,
        { search: searchTerm }
      );

      if (Array.isArray(searchResponse?.data) && searchResponse.data.length > 0) {
        const matchedProduct = searchResponse.data.find(
          (p: any) => p.slug === slug || p.name.toLowerCase() === searchTerm.toLowerCase()
        ) || searchResponse.data[0];
        
        console.log(`[API] Found product ID: ${matchedProduct.id} for slug: ${slug}`);
        const detail = await this.getProductById(matchedProduct.id);
        
        // If the detail fails (404) but we have the product from the search, use it as fallback
        if (!detail && matchedProduct) {
          console.warn(`[API] Detail endpoint failed for ${matchedProduct.id}, using search result data as fallback.`);
          return matchedProduct;
        }
        return detail;
      }
    } catch (searchError) {
      console.warn(`[API] Search fallback failed for "${slug}":`, searchError);
    }

    return null as any;
  }

  async getRelatedProducts(productTypeId: string): Promise<ApiProduct[]> {
    try {
      const endpoint = `${this.baseEndpoint}/products/${productTypeId}/related`;
      console.log("[RelatedProducts API] Request:", { endpoint, productTypeId });

      const response = await apiClient.get<
        | ApiProduct[]
        | { data?: ApiProduct[] }
      >(endpoint);
      console.log("[RelatedProducts API] Response:", response);

      const rawProducts = Array.isArray(response)
        ? response
        : response && typeof response === "object" && "data" in response && Array.isArray(response.data)
          ? response.data
          : [];

      return rawProducts;
    } catch (error) {
      console.error("[RelatedProducts API] Error:", error);
      throw error;
    }
  }

  async getProductSubtypes(productType: string): Promise<{ id: string; name: string }[]> {
    try {
      const typeSegment = String(productType || '').toUpperCase()
      const response = await apiClient.get<{ data?: { id: string; name: string }[] } | { id: string; name: string }[]>(
        `${this.baseEndpoint}/products/productsub/${typeSegment}`
      );

      if (Array.isArray(response)) {
        return response.map((r) => ({ id: String((r as any).id), name: (r as any).name }))
      }

      if (response && typeof response === 'object' && 'data' in response && Array.isArray(response.data)) {
        return response.data.map((r) => ({ id: String((r as any).id), name: (r as any).name }))
      }

      return []
    } catch (error) {
      throw error;
    }
  }

  async getProductFilters(
    productType?: string
  ): Promise<ProductFiltersData> {
    try {
      const filterQuery = productType ? { product_type: String(productType).toUpperCase() } : undefined;
      const response = await apiClient.get<
        ProductFiltersResponse | ApiProductFilterCategory[]
      >(`${this.baseEndpoint}/products/meta`, filterQuery)

      if (Array.isArray(response)) {
        return {
          product_types: response.map((item) => ({
            id: item.id,
            name: item.name,
            styles: Array.isArray(item.styles) ? item.styles : [],
          })),
          categories: [],
          sizes: [],
        };
      }

      const responseData = response?.data;

      if (Array.isArray(responseData)) {
        return {
          product_types: responseData.map((item) => ({
            id: item.id,
            name: item.name,
            styles: Array.isArray(item.styles) ? item.styles : [],
          })),
          categories: [],
          sizes: [],
        };
      }

      const productTypes =
        responseData &&
        typeof responseData === "object" &&
        Array.isArray(responseData.product_types)
          ? responseData.product_types.map((item) => ({
              id: item.id,
              name: item.name,
              styles: Array.isArray(item.styles) ? item.styles : [],
            }))
          : [];

      const categories =
        responseData &&
        typeof responseData === "object" &&
        Array.isArray(responseData.categories)
          ? responseData.categories.map((item) => ({
              id: item.id,
              name: item.name,
            }))
          : [];

      const sizes =
        responseData &&
        typeof responseData === "object" &&
        Array.isArray(responseData.sizes)
          ? responseData.sizes.map((item) => ({
              code: item.code,
              label: item.label,
            }))
          : [];

      return {
        product_types: productTypes,
        categories,
        sizes,
      };
    } catch (error) {
      throw error;
    }
  }
}