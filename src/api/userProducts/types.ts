export type ProductCategory =
	| 'basket'
	| 'bouquet'
	| 'bouquet'
	| 'BASKET'
	| 'BOUQUET'
	| 'BOUQUET'

export type ProductSortKey =
	| 'newest'
	| 'oldest'
	| 'low-to-high'
	| 'high-to-low'
	| 'A-Z'
	| 'Z-A'

export type UserProductsQueryParams = {
	category?: ProductCategory | string
	product_type?: 'basket' | 'bouquet' | string
	product_sub_type_id?: string | number
	stock_status?: 'in_stock' | 'out_of_stock' | string
	topselling?: boolean
	search?: string
	min_price?: number
	max_price?: number
	size?: string
	filter?: ProductSortKey
	newest?: boolean
	price_high_to_low?: boolean
	price_low_to_high?: boolean
	style?: string
	rating?: number
}

export type ApiProductMedia = {
	id: string
	media_url: string
	is_primary?: boolean
	media_type?: string
	alt_text?: string | null
}

export type ApiProductSize = {
	id: string
	size_code?: string
	label?: string
	price: string
	compare_at_price?: string
	discount_price?: string | null
	discount_percentage?: string | number | null
	is_discount?: boolean
	is_active?: boolean
	stock_quantity?: number | null
	fillers?: string[]
	colors?: {
		decorative_colors?: string[]
		net?: string[]
		product_color?: string[]
		ribbon?: string[]
		wrap_color?: string[]
		basket_color?: string[]
		glitter?: string[]
	}
}

export type ApiProduct = {
	id: string
	sizes?: ApiProductSize[]
	base_image_url?: string | null
	image_url?: string | null
	slug?: string
	name: string
	price: string
	compare_at_price?: string
	discount_price?: string | null
	discount_percentage?: string | number | null
	is_discount?: boolean
    description?: string
	short_description?: string
	media?: ApiProductMedia[]
	is_favorite?: boolean
}

export type UserProductsResponse = {
	data: ApiProduct[]
}

export type ApiProductFilterStyle = {
	id: string
	name: string
}

export type ApiProductFilterCategory = {
	id: string
	name: string
	styles: ApiProductFilterStyle[]
}

export type ApiFilterCategoryOption = {
	id: string
	name: string
}

export type ApiFilterSizeOption = {
	code: string
	label: string
}

export type ApiProductSubtype = {
	id: string
	name: string
}

export type ProductFiltersMetaData = {
	product_types?: ApiProductFilterCategory[]
	categories?: ApiFilterCategoryOption[]
	sizes?: ApiFilterSizeOption[]
}

export type ProductFiltersData = {
	product_types: ApiProductFilterCategory[]
	categories: ApiFilterCategoryOption[]
	sizes: ApiFilterSizeOption[]
	subtypes?: ApiProductSubtype[]
}

export type ProductFiltersResponse = {
	success?: boolean
	data?: ApiProductFilterCategory[] | ProductFiltersMetaData
}
