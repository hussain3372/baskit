"use client";

import React, { useEffect, useMemo, useRef, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { productApi, type CreateConfiguredProductPayload } from "@/api";
import { ProductSize } from "@/api/productSize";
import { ProductInventory } from "@/api/productInventory";
import type { InventoryItem, InventoryListResponse } from "@/api/productInventory/types";
import { ProductSubType, type ProductSubTypeData } from "@/api/productSubType";
import { MediaSection } from "./components/MediaSection";
import { ProductBasicsSection } from "./components/ProductBasicsSection";
import { SizesSection } from "./components/SizesSection";
import { StylesAndOccasionsSection } from "./components/StylesAndOccasionsSection";
import {
  colorOptions,
  bouquetColorOptions,
  basketColorOptions,
  createEmptySizeForm,
  defaultFillers,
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
} from "./components/types";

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
  return trimmed.length > 0 ? trimmed : [...defaultFillers];
};

const defaultMediaType = (isPrimary: boolean, existingMediaCount: number): "primary" | "secondary" | "other" => {
  if (isPrimary) {
    return "primary";
  }

  return existingMediaCount === 0 ? "primary" : "secondary";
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
      fillers: [...defaultFillers],
      stock_quantity: "",
      price: "",
      compare_at_price: "",
      discount_price: "",
    };
  }

  // Default fallback
  return createEmptySizeForm(sizeTemplateId);
};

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



export default function AddProductPage() {
  const router = useRouter();
  const submitGuardRef = useRef(false);
  const mediaPreviewUrlsRef = useRef<string[]>([]);

  const [form, setForm] = useState<ProductForm>(initialForm);
  const [errors, setErrors] = useState<FormErrors>({});
  const [sizeErrors, setSizeErrors] = useState<SizeErrors>({});
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [isLoadingOptions, setIsLoadingOptions] = useState(true);
  const [isLoadingStyles, setIsLoadingStyles] = useState(false);
  const [apiError, setApiError] = useState("");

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
        console.error("Failed to load product creation options:", error);
        setApiError("Failed to load product types, categories, sizes, or inventory items.");
      } finally {
        setIsLoadingOptions(false);
      }
    };

    loadStaticOptions();
  }, []);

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
        setForm((previous) => ({
          ...previous,
          product_style_ids: previous.product_style_ids.filter((styleId) =>
            styles.some((style) => style.id === styleId)
          ),
        }));
      } catch (error) {
        console.error("Failed to load product styles:", error);
        setProductStyles([]);
        setForm((previous) => ({ ...previous, product_style_ids: [] }));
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
    const loadCatalogBySubtypes = async () => {
      try {
        const params = form.product_sub_type_ids && form.product_sub_type_ids.length > 0
          ? { 'product_subtype_ids[]': form.product_sub_type_ids }
          : undefined;

        const inventoryRes = await new ProductInventory().getInventory<InventoryListResponse>(params);
        setCatalogItems(normalizeInventoryItems(inventoryRes));
      } catch (error) {
        console.error('Failed to load catalog items for selected subtypes:', error);
      }
    };

    loadCatalogBySubtypes();
  }, [form.product_sub_type_ids]);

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
    setForm((previous) => {
      const list = previous[field];
      const next = list.includes(value)
        ? list.filter((item) => item !== value)
        : [...list, value];

      return { ...previous, [field]: next };
    });
    clearFormError(field);
  };

  const updateFormField = <K extends keyof ProductForm>(field: K, value: ProductForm[K]) => {
    setForm((previous) => ({ ...previous, [field]: value }));
  };

  const clearFormError = (field: keyof FormErrors) => {
    setErrors((previous) => {
      if (!previous[field]) {
        return previous;
      }

      const next = { ...previous };
      delete next[field];
      return next;
    });
  };

  const handleProductTypeChange = (productTypeId: string) => {
    setForm((previous) => ({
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
    setForm((previous) => {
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

    setForm((previous) => {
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

    setErrors((previous) => {
      if (!previous.media) {
        return previous;
      }

      const next = { ...previous };
      delete next.media;
      return next;
    });
  };

  const removeMedia = (index: number) => {
    setForm((previous) => {
      const target = previous.media[index];
      if (target) {
        if (target.previewUrl.startsWith("blob:")) {
          URL.revokeObjectURL(target.previewUrl);
          mediaPreviewUrlsRef.current = mediaPreviewUrlsRef.current.filter(
            (previewUrl) => previewUrl !== target.previewUrl,
          );
        }
      }

      const nextMedia = previous.media.filter((_, currentIndex) => currentIndex !== index);
      if (nextMedia.length > 0 && !nextMedia.some((item) => item.is_primary)) {
        nextMedia[0] = { ...nextMedia[0], is_primary: true };
      }

      return { ...previous, media: nextMedia };
    });
  };

  const updateMediaAltText = (index: number, value: string) => {
    setForm((previous) => ({
      ...previous,
      media: previous.media.map((mediaItem, currentIndex) =>
        currentIndex === index ? { ...mediaItem, alt_text: value } : mediaItem
      ),
    }));
  };

  const setPrimaryMedia = (index: number, checked: boolean) => {
    setForm((previous) => ({
      ...previous,
      media: previous.media.map((mediaItem, currentIndex) => ({
        ...mediaItem,
        is_primary: checked ? currentIndex === index : false,
        type: checked && currentIndex === index ? "primary" : mediaItem.type,
      })),
    }));
  };

  const updateMediaType = (index: number, value: "primary" | "secondary" | "other") => {
    setForm((previous) => ({
      ...previous,
      media: previous.media.map((mediaItem, currentIndex) =>
        currentIndex === index ? { ...mediaItem, type: value } : mediaItem
      ),
    }));
  };

  const addSizeConfiguration = () => {
    if (!selectedSizeTemplateId) {
      setErrors((previous) => ({
        ...previous,
        sizes: "Select a size template before adding a configuration.",
      }));
      return;
    }

    if (form.sizes.some((size) => size.size_template_id === selectedSizeTemplateId)) {
      setErrors((previous) => ({
        ...previous,
        sizes: "This size template is already added.",
      }));
      return;
    }

    setForm((previous) => {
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
    setErrors((previous) => {
      const next = { ...previous };
      delete next.sizes;
      return next;
    });
  };

  const removeSizeConfiguration = (sizeIndex: number) => {
    setForm((previous) => ({
      ...previous,
      sizes: previous.sizes.filter((_, currentIndex) => currentIndex !== sizeIndex),
    }));
    setSizeErrors((previous) => {
      const next = { ...previous };
      const removedSize = form.sizes[sizeIndex];
      if (removedSize) {
        delete next[removedSize.size_template_id];
      }
      return next;
    });
  };

  const updateSizeField = (sizeIndex: number, updater: (size: SizeForm) => SizeForm) => {
    setForm((previous) => ({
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
    if (form.media.length === 0) nextErrors.media = "Upload at least one image";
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

      // Create FormData for binary file upload
      const formData = new FormData();

      // Add product data
      formData.append("product[product_type_id]", form.product_type_id);

      // Add product sub types (as array)
      if (form.product_sub_type_ids.length > 0) {
        form.product_sub_type_ids.forEach((subTypeId) => {
          formData.append("product_sub_type_ids[]", subTypeId);
        });
      }

      formData.append("product[name]", form.name.trim());
      formData.append("product[short_description]", form.short_description.trim());
      formData.append("product[description]", form.description.trim());
      formData.append("product[status]", form.status);
      formData.append("product[is_topselling]", form.topselling ? "true" : "false");
      formData.append("product[is_discount]", form.is_discount ? "true" : "false");
      if (form.is_discount) {
        formData.append("product[discount_percentage]", form.discount_percentage);
      }

      // Add product styles
      form.product_style_ids.forEach((styleId) => {
        formData.append("product_style_ids[]", styleId);
      });

      // Add categories
      form.category_ids.forEach((categoryId) => {
        formData.append("category_ids[]", categoryId);
      });

      // Add media files (binary)
      form.media.forEach((mediaItem, index) => {
        formData.append(`media[${index}][file]`, mediaItem.file);
        formData.append(`media[${index}][alt_text]`, mediaItem.alt_text.trim() || `${form.name.trim() || "Product"} image ${index + 1}`);
        formData.append(`media[${index}][is_primary]`, mediaItem.is_primary ? "true" : "false");
        formData.append(`media[${index}][type]`, mediaItem.type);
        formData.append(`media[${index}][sort_order]`, index.toString());
      });

      // Add sizes
      form.sizes.forEach((size, sizeIndex) => {
        const currentProductType = productTypes.find((t) => t.id === form.product_type_id);
        const productTypeName = currentProductType?.name;
        const resolvedColors = withDefaultColors(size, productTypeName);
        const resolvedFillers = withDefaultFillers(size, productTypeName);
        const isBouquet = isProductTypeBouquet(productTypeName);
        const isBasket = isProductTypeBasket(productTypeName);

        formData.append(`sizes[${sizeIndex}][size_template_id]`, size.size_template_id);

        // Add stock quantity
        if (size.stock_quantity) {
          formData.append(`sizes[${sizeIndex}][stock_quantity]`, size.stock_quantity);
        }

        // Add price fields
        if (size.price) {
          formData.append(`sizes[${sizeIndex}][price]`, size.price);
        }

        if (size.compare_at_price) {
          formData.append(`sizes[${sizeIndex}][compare_at_price]`, size.compare_at_price);
        }

        if (form.is_discount) {
          const discountPrice = calculateDiscountPrice(size.price, form.discount_percentage);
          if (discountPrice) {
            formData.append(`sizes[${sizeIndex}][discount_price]`, discountPrice);
          }
        }

        // Add items
        size.items
          .filter((item) => item.catalog_item_id && item.quantity.trim() && Number(item.quantity) > 0)
          .forEach((item, itemIndex) => {
            formData.append(`sizes[${sizeIndex}][items][${itemIndex}][catalog_item_id]`, item.catalog_item_id);
            formData.append(`sizes[${sizeIndex}][items][${itemIndex}][quantity]`, item.quantity);
          });

        // Add colors based on product type
        if (isBouquet) {
          formData.append(`sizes[${sizeIndex}][colors][wrap_color]`, JSON.stringify(resolvedColors.wrap_color || []));
          formData.append(`sizes[${sizeIndex}][colors][ribbon]`, JSON.stringify(resolvedColors.ribbon || []));
          formData.append(`sizes[${sizeIndex}][colors][glitter]`, JSON.stringify(resolvedColors.glitter || []));
        } else if (isBasket) {
          formData.append(`sizes[${sizeIndex}][colors][basket_color]`, JSON.stringify(resolvedColors.basket_color || []));
          formData.append(`sizes[${sizeIndex}][colors][net]`, JSON.stringify(resolvedColors.net || []));
          formData.append(`sizes[${sizeIndex}][colors][ribbon]`, JSON.stringify(resolvedColors.ribbon || []));
        } else {
          // Fallback for other product types
          formData.append(`sizes[${sizeIndex}][colors][ribbon]`, JSON.stringify(resolvedColors.ribbon || []));
          formData.append(`sizes[${sizeIndex}][colors][net]`, JSON.stringify(resolvedColors.net || []));
          formData.append(`sizes[${sizeIndex}][colors][product_color]`, JSON.stringify(resolvedColors.product_color || []));
        }

        // Add fillers only for basket type
        if (isBasket) {
          resolvedFillers.forEach((filler, fillerIndex) => {
            formData.append(`sizes[${sizeIndex}][fillers][${fillerIndex}]`, filler);
          });
        }
      });

      console.log("Submitting product with FormData");

      await productApi.createProductFull(formData as unknown as CreateConfiguredProductPayload);
      router.push("/admin/products");
      router.refresh();
    } catch (error) {
      console.error("Create product failed:", error);
      setApiError("Failed to create product.");
    } finally {
      setIsSubmitting(false);
      submitGuardRef.current = false;
    }
  };

  return (
    <div className="mx-auto max-w-[1440px] px-4 py-8 sm:px-6">
      <nav className="mb-6 flex items-center gap-2 text-sm text-gray-500 dark:text-gray-400">
        <Link href="/admin/products" className="transition-colors hover:text-gray-700 dark:hover:text-gray-200">
          Products
        </Link>
        <svg className="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
          <path strokeLinecap="round" strokeLinejoin="round" d="M8.25 4.5l7.5 7.5-7.5 7.5" />
        </svg>
        <span className="font-medium text-gray-800 dark:text-white/90">Add Product</span>
      </nav>

      <div className="mb-8">
        <h1 className="text-2xl font-bold text-gray-900 dark:text-white">Build a Product</h1>
        <p className="mt-1 text-sm text-gray-500 dark:text-gray-400">
          Define the product, attach styles and occasions, then configure one or more sizes with items, colors, and fillers.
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
            setForm((previous) => ({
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
            {isSubmitting ? "Creating..." : "Create Product"}
          </button>
        </div>
      </form>
    </div>
  );
}
