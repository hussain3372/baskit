export const statusOptions = ["ACTIVE", "INACTIVE"] as const;

export const colorOptions = {
  ribbon: [
    "#012A7F",
    "#E5AEB1",
    "#000000",
    "#FFFFFF",
    "#F75563",
    "#F7BA4C",
  ],
  net: [
    "#7155A2",
    "#E5AEB1",
    "#000000",
    "#D5D4D1",
    "#F7BA4C",
    "#F75563",
  ],
  product_color: [
    "#F8E453",
    "#ECEFF0",
    "#F47BD0",
    "#83D6FF",
    "#F75563",
    "#F7BA4C",
  ],
} as const;

export const bouquetColorOptions = {
  wrap_color: [
    "#7155A2",
    "#E5AEB1",
    "#000000",
    "#D5D4D1",
    "#F7BA4C",
    "#F75563",
  ],
  ribbon: [
     "#7155A2",
    "#E5AEB1",
    "#000000",
    "#D5D4D1",
    "#F7BA4C",
    "#F75563",
  ],
  glitter: [
    "#F8E453",
    "#ECEFF0",
    "#F47BD0",
    "#83D6FF",
    "#F75563",
    "#F7BA4C",
  ],
} as const;

export const basketColorOptions = {
  basket_color: [
    "#75412E",
    "#252525",
  ],
  net: [
    "#F47BD0",
    "#83D6FF",
    "#252525",
    "#FFFFFF",
  ],
  ribbon: [
    "#F47BD0",
    "#83D6FF",
    "#DF3B3B",
    "#252525",
    "#FFFFFF",
  ],
} as const;

export const defaultFillers = [
  "Shredded paper",
  "Tissue paper",
  "Confetti",
] as const;

export type ProductTypeOption = {
  id: string;
  name: string;
};

export type ProductSubTypeOption = {
  id: string;
  name: string;
};

export type ProductStyleOption = {
  id: string;
  name: string;
};

export type CategoryOption = {
  id: string;
  name: string;
};

export type SizeTemplateOption = {
  id: string;
  product_type_id: string;
  product_type_name: string;
  size_code: string;
  label: string;
  is_active: boolean;
  min_items: number | null;
  max_items: number | null;
};

export type MediaFormItem = {
  id?: string;
  file: File;
  previewUrl: string;
  alt_text: string;
  is_primary: boolean;
  type: "primary" | "secondary" | "other";
};

export type SizeItemForm = {
  catalog_item_id: string;
  quantity: string;
  price?: number;
};

export type SizeForm = {
  size_template_id: string;
  items: SizeItemForm[];
  colors: {
    ribbon: string[];
    net?: string[];
    product_color?: string[];
    wrap_color?: string[];
    basket_color?: string[];
    glitter?: string[];
  };
  fillers: string[];
  stock_quantity: string;
  price: string;
  compare_at_price: string;
  discount_price: string;
};

export type ProductForm = {
  product_type_id: string;
  product_sub_type_ids: string[];
  product_style_ids: string[];
  category_ids: string[];
  name: string;
  short_description: string;
  description: string;
  status: (typeof statusOptions)[number];
  topselling: boolean;
  is_discount: boolean;
  discount_percentage: string;
  media: MediaFormItem[];
  sizes: SizeForm[];
};

export type FormErrors = {
  product_type_id?: string;
  product_style_ids?: string;
  category_ids?: string;
  name?: string;
  short_description?: string;
  description?: string;
  discount_percentage?: string;
  media?: string;
  sizes?: string;
};

export type SizeErrors = Record<string, string>;

export const initialForm: ProductForm = {
  product_type_id: "",
  product_sub_type_ids: [],
  product_style_ids: [],
  category_ids: [],
  name: "",
  short_description: "",
  description: "",
  status: "ACTIVE",
  topselling: false,
  is_discount: false,
  discount_percentage: "",
  media: [],
  sizes: [],
};

export const createEmptySizeForm = (sizeTemplateId: string): SizeForm => ({
  size_template_id: sizeTemplateId,
  items: [{ catalog_item_id: "", quantity: "" }],
  colors: {
    ribbon: [...colorOptions.ribbon],
    net: [...colorOptions.net],
    product_color: [...colorOptions.product_color],
  },
  fillers: [...defaultFillers],
  stock_quantity: "",
  price: "",
  compare_at_price: "",
  discount_price: "",
});

export type ProductTypeKey = "bouquet" | "basket";

export const isProductTypeBouquet = (productTypeName: string | undefined): boolean => {
  return productTypeName?.toLowerCase() === "bouquet";
};

export const isProductTypeBasket = (productTypeName: string | undefined): boolean => {
  return productTypeName?.toLowerCase() === "basket";
};

export const getColorOptionsForProductType = (productTypeName: string | undefined) => {
  if (isProductTypeBouquet(productTypeName)) {
    return bouquetColorOptions;
  }
  if (isProductTypeBasket(productTypeName)) {
    return basketColorOptions;
  }
  return colorOptions;
};
