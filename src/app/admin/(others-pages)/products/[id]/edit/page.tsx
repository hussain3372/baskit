"use client";

import React, { useEffect, useMemo, useRef, useState } from "react";
import Link from "next/link";
import { useRouter, useParams } from "next/navigation";
import { CreateConfiguredProductPayload, productApi } from "@/api";
import { ProductSize } from "@/api/productSize";
import { ProductInventory } from "@/api/productInventory";
import type { InventoryItem, InventoryListResponse } from "@/api/productInventory/types";
import { ProductSubType, type ProductSubTypeData } from "@/api/productSubType";
import { MediaSection } from "../../add/components/MediaSection";
import { ProductBasicsSection } from "../../add/components/ProductBasicsSection";
import { SizesSection } from "../../add/components/SizesSection";
import { StylesAndOccasionsSection } from "../../add/components/StylesAndOccasionsSection";
import {
  colorOptions,
  bouquetColorOptions,
  basketColorOptions,
  createEmptySizeForm,
  initialForm,
  isProductTypeBouquet,
  isProductTypeBasket,
  type CategoryOption,
  type FormErrors,
  type ProductForm,
  type ProductSubTypeOption,
  type ProductStyleOption,
  type ProductTypeOption,
  type SizeErrors,
  type SizeForm,
  type SizeItemForm,
  type SizeTemplateOption,
} from "../../add/components/types";

const isRecord = (value: unknown): value is Record<string, unknown> => {
  return typeof value === "object" && value !== null;
};

const normalizeArray = <T,>(value: unknown): T[] => {
  if (Array.isArray(value)) {
    return value as T[];
  }

  if (isRecord(value)) {
    const data = value.data;

    if (Array.isArray(data)) {
      return data as T[];
    }

    if (isRecord(data) && Array.isArray(data.data)) {
      return data.data as T[];
    }
  }

  return [];
};

const normalizeSizeTemplates = (value: unknown): SizeTemplateOption[] => {
  if (isRecord(value) && isRecord(value.data) && Array.isArray(value.data.sizes)) {
    return value.data.sizes as SizeTemplateOption[];
  }

  return [];
};

const normalizeProductStyles = (value: unknown): ProductStyleOption[] => {
  const styleItems: unknown[] = [];

  if (Array.isArray(value)) {
    styleItems.push(...value);
  }

  if (isRecord(value)) {
    if (Array.isArray(value.data)) {
      styleItems.push(...value.data);
    }

    if (isRecord(value.data)) {
      if (Array.isArray(value.data.data)) {
        styleItems.push(...value.data.data);
      }

      if (Array.isArray(value.data.styles)) {
        styleItems.push(...value.data.styles);
      }
    }

    if (Array.isArray(value.styles)) {
      styleItems.push(...value.styles);
    }
  }

  return styleItems
    .filter(isRecord)
    .map((item) => ({
      id: String(item.id ?? ""),
      name: String(item.name ?? ""),
    }))
    .filter((item) => item.id.length > 0 && item.name.length > 0);
};

const normalizeInventoryItems = (value: unknown): InventoryItem[] => {
  if (isRecord(value) && isRecord(value.data) && Array.isArray(value.data.data)) {
    return value.data.data as InventoryItem[];
  }

  if (isRecord(value) && Array.isArray(value.data)) {
    return value.data as InventoryItem[];
  }

  return [];
};

const withDefaultColors = (size: SizeForm, productTypeName?: string) => {
  if (isProductTypeBouquet(productTypeName)) {
    return {
      wrap_color:
        size.colors.wrap_color?.length ?? 0 > 0
          ? size.colors.wrap_color
          : [...bouquetColorOptions.wrap_color],
      ribbon:
        size.colors.ribbon.length > 0
          ? size.colors.ribbon
          : [...bouquetColorOptions.ribbon],
      glitter:
        size.colors.glitter?.length ?? 0 > 0
          ? size.colors.glitter
          : [...bouquetColorOptions.glitter],
    };
  }

  if (isProductTypeBasket(productTypeName)) {
    return {
      basket_color:
        size.colors.basket_color?.length ?? 0 > 0
          ? size.colors.basket_color
          : [...basketColorOptions.basket_color],
      net:
        size.colors.net?.length ?? 0 > 0
          ? size.colors.net
          : [...basketColorOptions.net],
      ribbon:
        size.colors.ribbon.length > 0
          ? size.colors.ribbon
          : [...basketColorOptions.ribbon],
    };
  }

  return {
    ribbon: size.colors.ribbon.length > 0 ? size.colors.ribbon : [...colorOptions.ribbon],
    net: size.colors.net?.length ?? 0 > 0 ? size.colors.net : [...colorOptions.net],
    product_color:
      size.colors.product_color?.length ?? 0 > 0
        ? size.colors.product_color
        : [...colorOptions.product_color],
  };
};

const withDefaultFillers = (size: SizeForm, productTypeName?: string) => {
  // Only return fillers for basket type, bouquets don't have fillers
  if (isProductTypeBouquet(productTypeName)) {
    return [];
  }

  const trimmed = size.fillers.map((filler) => filler.trim()).filter(Boolean);
  return trimmed.length > 0 ? trimmed : [];
};

const createEmptySizeFormForProductType = (sizeTemplateId: string, productTypeName?: string): SizeForm => {
  if (isProductTypeBouquet(productTypeName)) {
    return {
      size_template_id: sizeTemplateId,
      items: [{ catalog_item_id: "", quantity: "" }],
      colors: {
        ribbon: [...bouquetColorOptions.ribbon],
        wrap_color: [...bouquetColorOptions.wrap_color],
        glitter: [...bouquetColorOptions.glitter],
      },
      fillers: [],
      stock_quantity: "",
      price: "",
      compare_at_price: "",
      discount_price: "",
    };
  }

  if (isProductTypeBasket(productTypeName)) {
    return {
      size_template_id: sizeTemplateId,
      items: [{ catalog_item_id: "", quantity: "" }],
      colors: {
        ribbon: [...basketColorOptions.ribbon],
        basket_color: [...basketColorOptions.basket_color],
        net: [...basketColorOptions.net],
      },
      fillers: [],
      stock_quantity: "",
      price: "",
      compare_at_price: "",
      discount_price: "",
    };
  }

  // Default fallback
  return createEmptySizeForm(sizeTemplateId);
};

const calculateDiscountPrice = (price: string, discountPercentage: string): string => {
  const numericPrice = Number(price);
  const numericPercentage = Number(discountPercentage);

  if (
    !Number.isFinite(numericPrice) ||
    !Number.isFinite(numericPercentage) ||
    numericPrice <= 0 ||
    numericPercentage <= 0
  ) {
    return "";
  }

  return Math.max(numericPrice - numericPrice * (numericPercentage / 100), 0).toFixed(2);
};

const isCompleteImageUrl = (url: string): boolean => {
  if (!url) return false;
  
  // Check if URL has a file path or extension beyond just the base URL
  // Incomplete URLs typically look like: "http://127.0.0.1:8000/" or "http://example.com/"
  // Complete URLs should have a path like: "http://127.0.0.1:8000/storage/images/product.jpg"
  
  try {
    const urlObj = new URL(url);
    const pathname = urlObj.pathname;
    
    // If pathname is only "/" or empty, it's incomplete
    if (!pathname || pathname === "/") {
      return false;
    }
    
    // If it has a real path component, it's likely complete
    return true;
  } catch {
    // If URL parsing fails, assume it's incomplete
    return false;
  }
};

const normalizeCategoryIds = (value: unknown): string[] => {
  const idPattern = /^[0-9a-f]{8}-[0-9a-f]{4}-[1-8][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i;
  const seen = new Set<string>();
  const collected: string[] = [];

  const addId = (candidate: unknown) => {
    if (typeof candidate !== "string") {
      return;
    }

    const trimmed = candidate.trim();
    if (!trimmed || seen.has(trimmed)) {
      return;
    }

    if (idPattern.test(trimmed)) {
      seen.add(trimmed);
      collected.push(trimmed);
    }
  };

  const walk = (input: unknown) => {
    if (typeof input === "string") {
      addId(input);
      return;
    }

    if (Array.isArray(input)) {
      input.forEach(walk);
      return;
    }

    if (!isRecord(input)) {
      return;
    }

    addId(input.id);
    addId(input.category_id);

    Object.entries(input).forEach(([key, entryValue]) => {
      const normalizedKey = key.toLowerCase();
      if (normalizedKey.includes("id") && typeof entryValue === "string") {
        addId(entryValue);
      }

      walk(entryValue);
    });
  };

  walk(value);

  return collected;
};

const normalizeProductSubTypeIds = (value: unknown): string[] => {
  if (typeof value === "string") {
    return [value];
  }

  if (Array.isArray(value)) {
    return value
      .map((item) => {
        if (typeof item === "string") {
          return item;
        }

        if (isRecord(item) && typeof item.id === "string") {
          return item.id;
        }

        return "";
      })
      .filter(Boolean);
  }

  if (isRecord(value)) {
    if (typeof value.id === "string") {
      return [value.id];
    }

    if (Array.isArray(value.data)) {
      return normalizeProductSubTypeIds(value.data);
    }

    if (isRecord(value.data)) {
      if (typeof value.data.id === "string") {
        return [value.data.id];
      }

      if (Array.isArray(value.data.data)) {
        return normalizeProductSubTypeIds(value.data.data);
      }
    }
  }

  return [];
};

const fileToDataUrl = (file: File): Promise<string> => {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => resolve(String(reader.result));
    reader.onerror = () => reject(reader.error ?? new Error("Unable to read file"));
    reader.readAsDataURL(file);
  });
};

const defaultMediaType = (isPrimary: boolean, existingMediaCount: number): "primary" | "secondary" | "other" => {
  if (isPrimary) {
    return "primary";
  }

  return existingMediaCount === 0 ? "primary" : "secondary";
};

interface ApiMediaItem {
  id: string;
  image: string;
  alt_text?: string;
  is_primary?: boolean;
  type?: "primary" | "secondary" | "other";
}

interface ApiSizeItem {
  id: string;
  catalog_item_id: string;
  name: string;
  quantity: number;
}

interface ApiSize {
  id: string;
  size_code: string;
  label: string;
  stock_quantity?: number;
  price?: number;
  compare_at_price?: number;
  discount_price?: number;
  items: ApiSizeItem[];
  colors: {
    net?: string[];
    ribbon: string[];
    product_color?: string[];
    wrap_color?: string[];
    basket_color?: string[];
    glitter?: string[];
  };
  fillers: string[];
}

interface ApiProductStyle {
  id: string;
  name: string;
}

interface ApiProductResponse {
  success: boolean;
  data: {
    id: string;
    product_type_id: string;
    sku: string;
    name: string;
    slug: string;
    short_description: string;
    description: string;
    status: string;
    is_topselling?: boolean;
    is_discount?: boolean;
    discount_percentage?: number | string | null;
    base_image_url?: string;
    category_ids?: string[];
    categories: string[];
    product_sub_type_id?: string;
    product_sub_type_ids?: string[];
    product_sub_types?: Array<{ id?: string; name?: string }>;
    media: ApiMediaItem[];
    product_styles: ApiProductStyle[];
    sizes: ApiSize[];
  };
}

export default function EditProductPage() {
  const router = useRouter();
  const params = useParams();
  const id = Array.isArray(params?.id) ? params.id[0] : params?.id;

  const submitGuardRef = useRef(false);
  const mediaPreviewUrlsRef = useRef<string[]>([]);

  const [form, setForm] = useState<ProductForm>(initialForm);
  const [errors, setErrors] = useState<FormErrors>({});
  const [sizeErrors, setSizeErrors] = useState<SizeErrors>({});
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [isLoadingData, setIsLoadingData] = useState(true);
  const [isLoadingOptions, setIsLoadingOptions] = useState(true);
  const [isLoadingStyles, setIsLoadingStyles] = useState(false);
  const [apiError, setApiError] = useState("");
  const [notFound, setNotFound] = useState(false);

  const [productTypes, setProductTypes] = useState<ProductTypeOption[]>([]);
  const [productSubTypes, setProductSubTypes] = useState<ProductSubTypeOption[]>([]);
  const [productStyles, setProductStyles] = useState<ProductStyleOption[]>([]);
  const [categories, setCategories] = useState<CategoryOption[]>([]);
  const [sizeTemplates, setSizeTemplates] = useState<SizeTemplateOption[]>([]);
  const [catalogItems, setCatalogItems] = useState<InventoryItem[]>([]);
  const [selectedSizeTemplateId, setSelectedSizeTemplateId] = useState("");
  const [isLoadingSubTypes, setIsLoadingSubTypes] = useState(false);

  const availableSizeTemplates = useMemo(() => {
    const activeTemplates = sizeTemplates.filter((template) => template.is_active !== false);
    if (!form.product_type_id) {
      return activeTemplates;
    }

    return activeTemplates.filter((template) => template.product_type_id === form.product_type_id);
  }, [form.product_type_id, sizeTemplates]);

  // Load product data on mount
  useEffect(() => {
    const loadProductData = async () => {
      if (!id) {
        setNotFound(true);
        return;
      }

      try {
        setIsLoadingData(true);
        const response = await productApi.getAdminProductById<ApiProductResponse>(id);
        const apiProduct = response.data;

        if (!apiProduct) {
          setNotFound(true);
          return;
        }

        // Transform API response to form structure
        // Filter out incomplete image URLs (e.g., "http://127.0.0.1:8000/" without a path)
        const mediaFromApi = apiProduct.media
          .filter((mediaItem) => isCompleteImageUrl(mediaItem.image))
          .map((mediaItem) => ({
            id: mediaItem.id,
            previewUrl: mediaItem.image,
            alt_text: mediaItem.alt_text || "",
            is_primary: mediaItem.is_primary || false,
            type: mediaItem.type ?? (mediaItem.is_primary ? "primary" : "secondary"),
            file: undefined as unknown as File,
          }));

        const normalizedMedia: ProductForm["media"] =
          mediaFromApi.length > 0
            ? mediaFromApi
            : apiProduct.base_image_url && isCompleteImageUrl(apiProduct.base_image_url)
              ? [
                  {
                    previewUrl: apiProduct.base_image_url,
                    alt_text: `${apiProduct.name} image`,
                    is_primary: true,
                    type: "primary",
                    file: undefined as unknown as File,
                  },
                ]
              : [];

        const transformedForm: ProductForm = {
          product_type_id: apiProduct.product_type_id,
          product_style_ids: apiProduct.product_styles.map((style) => style.id),
          category_ids: normalizeCategoryIds(apiProduct.category_ids ?? apiProduct.categories),
          name: apiProduct.name,
          product_sub_type_ids: normalizeProductSubTypeIds(
            apiProduct.product_sub_type_ids ??
              apiProduct.product_sub_type_id ??
              apiProduct.product_sub_types ??
              []
          ),
          short_description: apiProduct.short_description,
          description: apiProduct.description,
          status: apiProduct.status as "ACTIVE" | "INACTIVE",
          topselling: apiProduct.is_topselling ?? false,
          is_discount: apiProduct.is_discount ?? false,
          discount_percentage:
            apiProduct.discount_percentage !== undefined && apiProduct.discount_percentage !== null
              ? String(apiProduct.discount_percentage)
              : "",
          media: normalizedMedia,
          sizes: apiProduct.sizes.map((apiSize) => ({
            size_template_id: apiSize.id,
            stock_quantity: apiSize.stock_quantity !== undefined && apiSize.stock_quantity !== null ? String(apiSize.stock_quantity) : "",
            price: apiSize.price !== undefined && apiSize.price !== null ? String(apiSize.price) : "",
            compare_at_price: apiSize.compare_at_price !== undefined && apiSize.compare_at_price !== null ? String(apiSize.compare_at_price) : "",
            discount_price: apiSize.discount_price !== undefined && apiSize.discount_price !== null ? String(apiSize.discount_price) : "",
            items: apiSize.items.map((item) => ({
              catalog_item_id: item.catalog_item_id,
              quantity: String(item.quantity),
            })),
            colors: {
              net: apiSize.colors.net,
              ribbon: apiSize.colors.ribbon,
              product_color: apiSize.colors.product_color,
            },
            fillers: apiSize.fillers,
          })),
        };

        setForm(transformedForm);
      } catch (error) {
        console.error("Failed to load product:", error);
        setApiError("Failed to load product details.");
        setNotFound(true);
      } finally {
        setIsLoadingData(false);
      }
    };

    loadProductData();
  }, [id]);

  // Load static options on mount
  useEffect(() => {
    const loadStaticOptions = async () => {
      try {
        setIsLoadingOptions(true);
        const [typesRes, categoriesRes, sizesRes, inventoryRes] = await Promise.all([
          productApi.getProductTypes<unknown>({ is_active: true }),
          productApi.getCategory<unknown>({ is_active: true }),
          new ProductSize().getSizes(),
          new ProductInventory().getInventory<InventoryListResponse>(),
        ]);

        setProductTypes(normalizeArray<ProductTypeOption>(typesRes));
        setCategories(normalizeArray<CategoryOption>(categoriesRes));
        setSizeTemplates(normalizeSizeTemplates(sizesRes));
        setCatalogItems(normalizeInventoryItems(inventoryRes));
      } catch (error) {
        console.error("Failed to load product options:", error);
        setApiError("Failed to load product types, categories, sizes, or inventory items.");
      } finally {
        setIsLoadingOptions(false);
      }
    };

    loadStaticOptions();
  }, []);

  // Load styles when product type changes
  useEffect(() => {
    const loadStyles = async () => {
      if (!form.product_type_id) {
        setProductStyles([]);
        setIsLoadingStyles(false);
        return;
      }

      try {
        setIsLoadingStyles(true);
        const response = await productApi.getProductStyles<unknown>(form.product_type_id);
        const styles = normalizeProductStyles(response);
        setProductStyles(styles);
        setForm((previous: ProductForm) => ({
          ...previous,
          product_style_ids: previous.product_style_ids.filter((styleId) =>
            styles.some((style) => style.id === styleId)
          ),
        }));
      } catch (error) {
        console.error("Failed to load product styles:", error);
        setProductStyles([]);
        setForm((previous: ProductForm) => ({ ...previous, product_style_ids: [] }));
      } finally {
        setIsLoadingStyles(false);
      }
    };

    loadStyles();
  }, [form.product_type_id]);

  useEffect(() => {
    const loadSubTypes = async () => {
      if (!form.product_type_id) {
        setProductSubTypes([]);
        return;
      }

      try {
        setIsLoadingSubTypes(true);
        const response = await new ProductSubType().getSubtypesDropdown(form.product_type_id);
        const options = response.map((item: ProductSubTypeData) => ({
          id: item.id || "",
          name: item.name,
        }));

        setProductSubTypes(options);

        setForm((previous) => {
          if (previous.product_sub_type_ids.length === 0) {
            return previous;
          }

          const validIds = previous.product_sub_type_ids.filter((id) =>
            options.some((option) => option.id === id)
          );

          return { ...previous, product_sub_type_ids: validIds };
        });
      } catch (error) {
        console.error("Failed to load product sub types:", error);
        setProductSubTypes([]);
        setForm((previous) => ({ ...previous, product_sub_type_ids: [] }));
      } finally {
        setIsLoadingSubTypes(false);
      }
    };

    loadSubTypes();
  }, [form.product_type_id]);

  useEffect(() => {
    return () => {
      mediaPreviewUrlsRef.current.forEach((previewUrl) => URL.revokeObjectURL(previewUrl));
      mediaPreviewUrlsRef.current = [];
    };
  }, []);

  const setToggleArray = (
    field: "product_style_ids" | "category_ids",
    value: string,
  ) => {
    setForm((previous: ProductForm) => {
      const list = previous[field];
      const next = list.includes(value)
        ? list.filter((item) => item !== value)
        : [...list, value];

      return { ...previous, [field]: next };
    });
    clearFormError(field);
  };

  const updateFormField = <K extends keyof ProductForm>(field: K, value: ProductForm[K]) => {
    setForm((previous: ProductForm) => ({ ...previous, [field]: value }));
  };

  const clearFormError = (field: keyof FormErrors) => {
    setErrors((previous: FormErrors) => {
      if (!previous[field]) {
        return previous;
      }

      const next = { ...previous };
      delete next[field];
      return next;
    });
  };

  const handleProductTypeChange = (productTypeId: string) => {
    setForm((previous: ProductForm) => ({
      ...previous,
      product_type_id: productTypeId,
      product_sub_type_ids: [],
      product_style_ids: [],
      sizes: [],
    }));
    setProductSubTypes([]);
    setSelectedSizeTemplateId("");
    clearFormError("product_type_id");
    clearFormError("product_style_ids");
    clearFormError("sizes");
    setSizeErrors({});
  };

  const handleProductSubTypeChange = (productSubTypeId: string) => {
    setForm((previous: ProductForm) => {
      const list = previous.product_sub_type_ids;
      const next = list.includes(productSubTypeId)
        ? list.filter((item) => item !== productSubTypeId)
        : [...list, productSubTypeId];

      return { ...previous, product_sub_type_ids: next };
    });
  };

  const handleMediaFiles = (files: File[]) => {
    if (files.length === 0) {
      return;
    }

    setForm((previous: ProductForm) => {
      const nextMedia = [...previous.media];
      const hasPrimary = nextMedia.some((item) => item.is_primary);

      files.forEach((file, index) => {
        const previewUrl = URL.createObjectURL(file);
        const shouldBePrimary = !hasPrimary && nextMedia.length === index;
        mediaPreviewUrlsRef.current.push(previewUrl);
        nextMedia.push({
          file,
          previewUrl,
          alt_text: "",
          is_primary: shouldBePrimary,
          type: defaultMediaType(shouldBePrimary, nextMedia.length),
        });
      });

      if (nextMedia.length > 0 && !nextMedia.some((item) => item.is_primary)) {
        nextMedia[0] = { ...nextMedia[0], is_primary: true };
      }

      return { ...previous, media: nextMedia };
    });

    setErrors((previous: FormErrors) => {
      if (!previous.media) {
        return previous;
      }

      const next = { ...previous };
      delete next.media;
      return next;
    });
  };

  const removeMedia = (index: number) => {
    setForm((previous: ProductForm) => {
      const target = previous.media[index];
      if (target && target.previewUrl.startsWith("blob:")) {
        URL.revokeObjectURL(target.previewUrl);
        mediaPreviewUrlsRef.current = mediaPreviewUrlsRef.current.filter(
          (previewUrl) => previewUrl !== target.previewUrl,
        );
      }

      const nextMedia = previous.media.filter((_, currentIndex) => currentIndex !== index);
      if (nextMedia.length > 0 && !nextMedia.some((item) => item.is_primary)) {
        nextMedia[0] = { ...nextMedia[0], is_primary: true };
      }

      return { ...previous, media: nextMedia };
    });
  };

  const updateMediaAltText = (index: number, value: string) => {
    setForm((previous: ProductForm) => ({
      ...previous,
      media: previous.media.map((mediaItem, currentIndex) =>
        currentIndex === index ? { ...mediaItem, alt_text: value } : mediaItem
      ),
    }));
  };

  const setPrimaryMedia = (index: number, checked: boolean) => {
    setForm((previous: ProductForm) => ({
      ...previous,
      media: previous.media.map((mediaItem, currentIndex) => ({
        ...mediaItem,
        is_primary: checked ? currentIndex === index : false,
        type: checked && currentIndex === index ? "primary" : mediaItem.type,
      })),
    }));
  };

  const updateMediaType = (index: number, value: "primary" | "secondary" | "other") => {
    setForm((previous: ProductForm) => ({
      ...previous,
      media: previous.media.map((mediaItem, currentIndex) =>
        currentIndex === index ? { ...mediaItem, type: value } : mediaItem
      ),
    }));
  };

  const addSizeConfiguration = () => {
    if (!selectedSizeTemplateId) {
      setErrors((previous: FormErrors) => ({
        ...previous,
        sizes: "Select a size template before adding a configuration.",
      }));
      return;
    }

    if (form.sizes.some((size) => size.size_template_id === selectedSizeTemplateId)) {
      setErrors((previous: FormErrors) => ({
        ...previous,
        sizes: "This size template is already added.",
      }));
      return;
    }

    setForm((previous: ProductForm) => {
      const productType = productTypes.find((t) => t.id === previous.product_type_id);
      return {
        ...previous,
        sizes: [
          ...previous.sizes,
          createEmptySizeFormForProductType(selectedSizeTemplateId, productType?.name),
        ],
      };
    });
    setSelectedSizeTemplateId("");
    setSizeErrors({});
    setErrors((previous: FormErrors) => {
      const next = { ...previous };
      delete next.sizes;
      return next;
    });
  };

  const removeSizeConfiguration = (sizeIndex: number) => {
    setForm((previous: ProductForm) => ({
      ...previous,
      sizes: previous.sizes.filter((_, currentIndex) => currentIndex !== sizeIndex),
    }));
    setSizeErrors((previous: SizeErrors) => {
      const next = { ...previous };
      const removedSize = form.sizes[sizeIndex];
      if (removedSize) {
        delete next[removedSize.size_template_id];
      }
      return next;
    });
  };

  const updateSizeField = (sizeIndex: number, updater: (size: SizeForm) => SizeForm) => {
    setForm((previous: ProductForm) => ({
      ...previous,
      sizes: previous.sizes.map((size, currentIndex) =>
        currentIndex === sizeIndex ? updater(size) : size
      ),
    }));
  };

  const addSizeItemRow = (sizeIndex: number) => {
    updateSizeField(sizeIndex, (size) => ({
      ...size,
      items: [...size.items, { catalog_item_id: "", quantity: "" }],
    }));
  };

  const updateSizeItemRow = (
    sizeIndex: number,
    rowIndex: number,
    field: keyof SizeItemForm,
    value: string,
  ) => {
    if (field === "quantity" && !/^\d*$/.test(value)) {
      return;
    }

    updateSizeField(sizeIndex, (size) => ({
      ...size,
      items: size.items.map((item, currentIndex) =>
        currentIndex === rowIndex ? { ...item, [field]: value } : item
      ),
    }));
  };

  const removeSizeItemRow = (sizeIndex: number, rowIndex: number) => {
    updateSizeField(sizeIndex, (size) => {
      if (size.items.length === 1) {
        return size;
      }

      return {
        ...size,
        items: size.items.filter((_, currentIndex) => currentIndex !== rowIndex),
      };
    });
  };

  const toggleSizeColor = (
    sizeIndex: number,
    channel: keyof SizeForm["colors"],
    color: string,
  ) => {
    updateSizeField(sizeIndex, (size) => {
      const current = size.colors[channel] || [];
      return {
        ...size,
        colors: {
          ...size.colors,
          [channel]: current.includes(color)
            ? current.filter((item) => item !== color)
            : [...current, color],
        },
      };
    });
  };

  const addFillerRow = (sizeIndex: number) => {
    updateSizeField(sizeIndex, (size) => ({
      ...size,
      fillers: [...size.fillers, ""],
    }));
  };

  const updateFillerRow = (sizeIndex: number, fillerIndex: number, value: string) => {
    updateSizeField(sizeIndex, (size) => ({
      ...size,
      fillers: size.fillers.map((filler, currentIndex) =>
        currentIndex === fillerIndex ? value : filler
      ),
    }));
  };

  const removeFillerRow = (sizeIndex: number, fillerIndex: number) => {
    updateSizeField(sizeIndex, (size) => {
      if (size.fillers.length === 1) {
        return size;
      }

      return {
        ...size,
        fillers: size.fillers.filter((_, currentIndex) => currentIndex !== fillerIndex),
      };
    });
  };

  const appendSizeError = (
    nextSizeErrors: SizeErrors,
    sizeTemplateId: string,
    message: string,
  ) => {
    nextSizeErrors[sizeTemplateId] = nextSizeErrors[sizeTemplateId]
      ? `${nextSizeErrors[sizeTemplateId]} ${message}`
      : message;
  };

  const validate = (): boolean => {
    const nextErrors: FormErrors = {};
    const nextSizeErrors: SizeErrors = {};
    const currentProductType = productTypes.find((t) => t.id === form.product_type_id);
    const productTypeName = currentProductType?.name;
    const isBouquet = isProductTypeBouquet(productTypeName);
    const isBasket = isProductTypeBasket(productTypeName);

    if (!form.product_type_id) nextErrors.product_type_id = "Product type is required";
    if (form.product_style_ids.length === 0) nextErrors.product_style_ids = "Select at least one product style";
    if (form.category_ids.length === 0) nextErrors.category_ids = "Select at least one occasion";
    if (!form.name.trim()) nextErrors.name = "Product name is required";
    if (!form.short_description.trim()) nextErrors.short_description = "Short description is required";
    if (!form.description.trim()) nextErrors.description = "Description is required";
    if (form.is_discount) {
      const discountPercentage = Number(form.discount_percentage);
      if (!form.discount_percentage.trim()) {
        nextErrors.discount_percentage = "Discount percentage is required";
      } else if (!Number.isFinite(discountPercentage) || discountPercentage <= 0 || discountPercentage > 100) {
        nextErrors.discount_percentage = "Discount percentage must be between 0 and 100";
      }
    }
    
    // Check for valid media (complete URLs or new files)
    const validMedia = form.media.filter((mediaItem) => 
      mediaItem.file || isCompleteImageUrl(mediaItem.previewUrl)
    );
    if (validMedia.length === 0) nextErrors.media = "Upload at least one image or provide valid existing images";
    if (form.sizes.length === 0) nextErrors.sizes = "Add at least one size configuration";

    form.sizes.forEach((size) => {
      const resolvedColors = withDefaultColors(size, productTypeName);
      const resolvedFillers = withDefaultFillers(size, productTypeName);
      const validItems = size.items.filter(
        (item) => item.catalog_item_id && item.quantity.trim() && Number(item.quantity) > 0
      );
      const sizeTemplate = sizeTemplates.find((template) => template.id === size.size_template_id);
      const totalQuantity = validItems.reduce((total, item) => total + Number(item.quantity), 0);

      if (validItems.length === 0) {
        appendSizeError(nextSizeErrors, size.size_template_id, "Add at least one catalog item and quantity.");
      }

      if (!size.price || Number(size.price) <= 0) {
        appendSizeError(nextSizeErrors, size.size_template_id, "Price must be greater than 0.");
      }

      if (sizeTemplate?.min_items !== null && sizeTemplate?.min_items !== undefined && totalQuantity < sizeTemplate.min_items) {
        appendSizeError(
          nextSizeErrors,
          size.size_template_id,
          `Total quantity must be at least ${sizeTemplate.min_items}.`,
        );
      }

      if (sizeTemplate?.max_items !== null && sizeTemplate?.max_items !== undefined && totalQuantity > sizeTemplate.max_items) {
        appendSizeError(
          nextSizeErrors,
          size.size_template_id,
          `Total quantity cannot exceed ${sizeTemplate.max_items}.`,
        );
      }

      // Validate colors based on product type
      if (isBouquet) {
        if (
          !resolvedColors.wrap_color ||
          resolvedColors.wrap_color.length === 0 ||
          !resolvedColors.ribbon ||
          resolvedColors.ribbon.length === 0 ||
          !resolvedColors.glitter ||
          resolvedColors.glitter.length === 0
        ) {
          appendSizeError(nextSizeErrors, size.size_template_id, "Select at least one color in each group (wrap, ribbon, glitter).");
        }
      } else if (isBasket) {
        if (
          !resolvedColors.basket_color ||
          resolvedColors.basket_color.length === 0 ||
          !resolvedColors.net ||
          resolvedColors.net.length === 0 ||
          !resolvedColors.ribbon ||
          resolvedColors.ribbon.length === 0
        ) {
          appendSizeError(nextSizeErrors, size.size_template_id, "Select at least one color in each group (basket, net, ribbon).");
        }

        // Only validate fillers for basket
        if (resolvedFillers.length === 0) {
          appendSizeError(nextSizeErrors, size.size_template_id, "Add at least one filler.");
        }
      }
    });

    setErrors(nextErrors);
    setSizeErrors(nextSizeErrors);

    return Object.keys(nextErrors).length === 0 && Object.keys(nextSizeErrors).length === 0;
  };

  const handleSubmit = async (event: React.FormEvent) => {
    event.preventDefault();

    if (submitGuardRef.current) {
      return;
    }

    submitGuardRef.current = true;
    setApiError("");

    if (!validate()) {
      submitGuardRef.current = false;
      return;
    }

    try {
      setIsSubmitting(true);

      // Process media: new files send as File, existing URLs send as-is
      const media = form.media
        .filter((mediaItem) => mediaItem.file || isCompleteImageUrl(mediaItem.previewUrl))
        .map((mediaItem, index) => ({
          ...(mediaItem.id ? { id: mediaItem.id } : {}),
          ...(mediaItem.file ? { file: mediaItem.file } : { image: mediaItem.previewUrl }),
          alt_text: mediaItem.alt_text.trim() || `${form.name.trim() || "Product"} image ${index + 1}`,
          is_primary: mediaItem.is_primary,
          type: mediaItem.type,
          sort_order: index,
        }));

      const payload: CreateConfiguredProductPayload = {
           product: {
             product_type_id: form.product_type_id,
             name: form.name.trim(),
             short_description: form.short_description.trim(),
             description: form.description.trim(),
             status: form.status,
             is_topselling: form.topselling,
             is_discount: form.is_discount,
             discount_percentage: form.is_discount ? Number(form.discount_percentage) : undefined,
           },
           product_style_ids: form.product_style_ids,
           category_ids: form.category_ids,
           media: media as CreateConfiguredProductPayload["media"],
           sizes: form.sizes.map((size) => {
             const currentProductType = productTypes.find((t) => t.id === form.product_type_id);
             const productTypeName = currentProductType?.name;
             const resolvedColors = withDefaultColors(size, productTypeName);
             const resolvedFillers = withDefaultFillers(size, productTypeName);
             const isBouquet = isProductTypeBouquet(productTypeName);
             const isBasket = isProductTypeBasket(productTypeName);

             const sizeData: CreateConfiguredProductPayload["sizes"][number] = {
               size_template_id: size.size_template_id,
               stock_quantity: size.stock_quantity ? Number(size.stock_quantity) : undefined,
               price: size.price ? Number(size.price) : undefined,
               compare_at_price: size.compare_at_price ? Number(size.compare_at_price) : undefined,
               discount_price:
                 form.is_discount && calculateDiscountPrice(size.price, form.discount_percentage)
                   ? Number(calculateDiscountPrice(size.price, form.discount_percentage))
                   : undefined,
               items: size.items
                 .filter((item) => item.catalog_item_id && item.quantity.trim() && Number(item.quantity) > 0)
                 .map((item) => ({
                   catalog_item_id: item.catalog_item_id,
                   quantity: Number(item.quantity),
                 })),
               colors: {
                 ribbon: [],
                 net: [],
                 product_color: [],
               },
               fillers: [],
             };

             // Add colors based on product type
             if (isBouquet) {
               sizeData.colors = {
                 wrap_color: resolvedColors.wrap_color || [],
                 ribbon: resolvedColors.ribbon || [],
                 glitter: resolvedColors.glitter || [],
               };
             } else if (isBasket) {
               sizeData.colors = {
                 basket_color: resolvedColors.basket_color || [],
                 net: resolvedColors.net || [],
                 ribbon: resolvedColors.ribbon || [],
               };
               // Add fillers only for basket
               sizeData.fillers = resolvedFillers;
             } else {
               // Fallback for other product types
               sizeData.colors = {
                 ribbon: resolvedColors.ribbon || [],
                 net: resolvedColors.net || [],
                 product_color: resolvedColors.product_color || [],
               };
               sizeData.fillers = resolvedFillers;
             }

             return sizeData;
           }) as CreateConfiguredProductPayload["sizes"],
         };

      await productApi.updateProductFull(id!, payload);
      router.push("/admin/products");
      router.refresh();
    } catch (error) {
      console.error("Update product failed:", error);
      setApiError("Failed to update product.");
    } finally {
      setIsSubmitting(false);
      submitGuardRef.current = false;
    }
  };

  // Loading state
  if (isLoadingData) {
    return (
      <div className="mx-auto max-w-[1440px] px-4 py-8 sm:px-6">
        <div className="flex items-center justify-center min-h-[60vh]">
          <div className="flex items-center gap-2 text-sm text-gray-500 dark:text-gray-400">
            <svg className="h-5 w-5 animate-spin" fill="none" viewBox="0 0 24 24">
              <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" />
              <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4z" />
            </svg>
            Loading product...
          </div>
        </div>
      </div>
    );
  }

  // Not found state
  if (notFound) {
    return (
      <div className="mx-auto max-w-[1440px] px-4 py-8 sm:px-6">
        <div className="flex flex-col items-center justify-center min-h-[60vh] gap-4 text-center">
          <div className="flex h-16 w-16 items-center justify-center rounded-full bg-gray-100 dark:bg-white/5">
            <svg className="h-8 w-8 text-gray-400" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1.5}>
              <path strokeLinecap="round" strokeLinejoin="round" d="M21 21l-5.197-5.197m0 0A7.5 7.5 0 105.196 15.803 7.5 7.5 0 0016.803 15.803z" />
            </svg>
          </div>
          <div>
            <h2 className="text-xl font-semibold text-gray-800 dark:text-white">Product not found</h2>
            <p className="mt-1 text-sm text-gray-500 dark:text-gray-400">The product you&apos;re looking for doesn&apos;t exist.</p>
          </div>
          <Link href="/admin/products" className="inline-flex items-center gap-2 rounded-xl bg-brand-500 px-5 py-2.5 text-sm font-medium text-white hover:bg-brand-600 transition-colors">
            Back to Products
          </Link>
        </div>
      </div>
    );
  }

  return (
    <div className="mx-auto max-w-[1440px] px-4 py-8 sm:px-6">
      <nav className="mb-6 flex items-center gap-2 text-sm text-gray-500 dark:text-gray-400">
        <Link href="/admin/products" className="transition-colors hover:text-gray-700 dark:hover:text-gray-200">
          Products
        </Link>
        <svg className="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
          <path strokeLinecap="round" strokeLinejoin="round" d="M8.25 4.5l7.5 7.5-7.5 7.5" />
        </svg>
        <Link href={`/admin/products/${id}`} className="transition-colors hover:text-gray-700 dark:hover:text-gray-200">
          {form.name || "Product"}
        </Link>
        <svg className="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
          <path strokeLinecap="round" strokeLinejoin="round" d="M8.25 4.5l7.5 7.5-7.5 7.5" />
        </svg>
        <span className="font-medium text-gray-800 dark:text-white/90">Edit</span>
      </nav>

      <div className="mb-8">
        <h1 className="text-2xl font-bold text-gray-900 dark:text-white">Edit Product</h1>
        <p className="mt-1 text-sm text-gray-500 dark:text-gray-400">
          Modify the product details, styles, sizes, and media.
        </p>
      </div>

      {apiError && (
        <div className="mb-4 rounded-lg border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-600 dark:border-red-500/20 dark:bg-red-500/10 dark:text-red-400">
          {apiError}
        </div>
      )}

      <form onSubmit={handleSubmit} className="space-y-6">
        <ProductBasicsSection
          form={form}
          errors={errors}
          isLoadingOptions={isLoadingOptions}
          productTypes={productTypes}
          productSubTypes={productSubTypes}
          isLoadingSubTypes={isLoadingSubTypes}
          onProductTypeChange={handleProductTypeChange}
          onProductSubTypeChange={handleProductSubTypeChange}
          onNameChange={(value) => updateFormField("name", value)}
          onShortDescriptionChange={(value) => updateFormField("short_description", value)}
          onDescriptionChange={(value) => updateFormField("description", value)}
          onStatusChange={(value) => updateFormField("status", value)}
          onTopSellingChange={(value) => updateFormField("topselling", value)}
          onDiscountChange={(value) =>
            setForm((previous: ProductForm) => ({
              ...previous,
              is_discount: value,
              discount_percentage: value ? previous.discount_percentage : "",
            }))
          }
          onDiscountPercentageChange={(value) => updateFormField("discount_percentage", value)}
        />

        <StylesAndOccasionsSection
          form={form}
          errors={errors}
          productStyles={productStyles}
          categories={categories}
          isLoadingStyles={isLoadingStyles}
          onToggle={setToggleArray}
        />

        <MediaSection
          form={form}
          errors={errors}
          onMediaFiles={handleMediaFiles}
          onRemoveMedia={removeMedia}
          onUpdateAltText={updateMediaAltText}
          onSetPrimaryMedia={setPrimaryMedia}
          onUpdateMediaType={updateMediaType}
        />

        <SizesSection
          form={form}
          errors={errors}
          sizeErrors={sizeErrors}
          selectedSizeTemplateId={selectedSizeTemplateId}
          availableSizeTemplates={availableSizeTemplates}
          sizeTemplates={sizeTemplates}
          catalogItems={catalogItems}
          productTypeName={productTypes.find((t) => t.id === form.product_type_id)?.name}
          onSelectedSizeTemplateChange={setSelectedSizeTemplateId}
          onAddSizeConfiguration={addSizeConfiguration}
          onRemoveSizeConfiguration={removeSizeConfiguration}
          onAddSizeItemRow={addSizeItemRow}
          onUpdateSizeItemRow={updateSizeItemRow}
          onRemoveSizeItemRow={removeSizeItemRow}
          onUpdateSizeField={updateSizeField}
          onAddFillerRow={addFillerRow}
          onUpdateFillerRow={updateFillerRow}
          onRemoveFillerRow={removeFillerRow}
          onToggleSizeColor={toggleSizeColor}
        />

        <div className="flex flex-col-reverse gap-3 sm:flex-row sm:justify-end">
          <Link
            href="/admin/products"
            className="inline-flex items-center justify-center rounded-xl border border-gray-200 bg-white px-6 py-2.5 text-sm font-medium text-gray-700 transition-colors hover:bg-gray-50 dark:border-white/10 dark:bg-white/3 dark:text-gray-300 dark:hover:bg-white/5"
          >
            Cancel
          </Link>
          <button
            type="submit"
            disabled={isSubmitting || isLoadingOptions}
            className="inline-flex items-center justify-center gap-2 rounded-xl bg-brand-500 px-6 py-2.5 text-sm font-medium text-white transition-colors hover:bg-brand-600 disabled:cursor-not-allowed disabled:opacity-60"
          >
            {isSubmitting ? "Saving..." : "Save Changes"}
          </button>
        </div>
      </form>
    </div> 
  );
}
