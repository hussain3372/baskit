"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import {
  Table,
  TableBody,
  TableCell,
  TableHeader,
  TableRow,
} from "../../../../components/ui/table";
import Badge from "../../../../components/ui/badge/Badge";
import Pagination from "@/components/tables/Pagination";
import ConfirmationModal from "@/components/example/ModalExample/ConfirmationModal";
import { productApi } from "@/api";

interface Product {
  id: string;
  product: {
    name: string;
    category: string;
  };
  sku: string;
  stock: number;
  tier: string;
  slug: string;
  status: "ACTIVE" | "INACTIVE";
  price: string;
}

interface ApiProductSize {
  stock_quantity?: number;
}

interface ApiProduct {
  id: string;
  name?: string;
  sku?: string;
  categories?: string[];
  status?: string;
  tier?: string;
  slug?: string;
  price?: string | number;
  sizes?: ApiProductSize[];
}

interface ProductsApiResponse {
  success?: boolean;
  message?: string;
  pagination?: {
    total?: number;
    per_page?: number;
    current_page?: number;
    last_page?: number;
  };
  meta?: {
    total?: number;
    per_page?: number;
    current_page?: number;
    last_page?: number;
  };
  data?: ApiProduct[] | {
    data?: ApiProduct[];
    pagination?: {
      total?: number;
      per_page?: number;
      current_page?: number;
      last_page?: number;
    };
    meta?: {
      total?: number;
      per_page?: number;
      current_page?: number;
      last_page?: number;
    };
  };
}

const isRecord = (value: unknown): value is Record<string, unknown> => {
  return typeof value === "object" && value !== null;
};

const isPaginationLike = (value: unknown): value is Record<string, unknown> => {
  if (!isRecord(value)) {
    return false;
  }

  return (
    "total" in value ||
    "per_page" in value ||
    "last_page" in value ||
    "current_page" in value
  );
};

const extractProducts = (response: ProductsApiResponse): ApiProduct[] => {
  if (Array.isArray(response.data)) {
    return response.data;
  }

  if (isRecord(response.data) && Array.isArray(response.data.data)) {
    return response.data.data as ApiProduct[];
  }

  return [];
};

const extractPagination = (response: ProductsApiResponse) => {
  const nested = isRecord(response.data) ? response.data : undefined;

  const source = [
    nested?.pagination,
    nested?.meta,
    nested,
    response.pagination,
    response.meta,
    response,
  ].find((candidate) => isPaginationLike(candidate)) ?? {};

  const sourceRecord = source as Record<string, unknown>;
  const total = Number(sourceRecord.total ?? 0);
  const perPage = Number(sourceRecord.per_page ?? 0);
  const explicitLastPage = Number(sourceRecord.last_page ?? 0);

  const safePerPage = perPage > 0 ? perPage : 20;
  const computedLastPage = total > 0 ? Math.ceil(total / safePerPage) : 1;

  return {
    total: total > 0 ? total : 0,
    perPage: safePerPage,
    lastPage: Math.max(1, explicitLastPage > 0 ? explicitLastPage : computedLastPage),
  };
};

const mapApiProducts = (apiProducts: ApiProduct[]): Product[] => {
  return apiProducts.map((item) => {
    const numericPrice = Number(item.price ?? 0);
    const safePrice = Number.isFinite(numericPrice) ? numericPrice : 0;
    const stock = (item.sizes || []).reduce(
      (sum, size) => sum + (size.stock_quantity || 0),
      0
    );
    const categoryCount = item.categories?.length || 0;

    return {
      id: item.id,
      product: {
        name: item.name || "Untitled product",
        category:
          categoryCount > 0
            ? `${categoryCount} categor${categoryCount > 1 ? "ies" : "y"}`
            : "No category",
      },
      sku: item.sku || "-",
      stock,
      slug: item.slug || "-",
      tier: item.tier || "-",
      status: item.status === "INACTIVE" ? "INACTIVE" : "ACTIVE",
      price: `$${safePrice.toFixed(2)}`,
    };
  });
};

export default function ProductsTable() {
  const [currentPage, setCurrentPage] = useState(1);
  const [products, setProducts] = useState<Product[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [fetchError, setFetchError] = useState("");
  const [isDeleting, setIsDeleting] = useState(false);
  const [deleteModal, setDeleteModal] = useState<{ open: boolean; id: string | null }>({ open: false, id: null });
  const [pagination, setPagination] = useState({
    total: 0,
    perPage: 20,
    lastPage: 1,
  });

  const itemsPerPage = pagination.perPage;
  const totalPages = Math.max(1, pagination.lastPage);
  const showingFrom = pagination.total === 0 ? 0 : (currentPage - 1) * itemsPerPage + 1;
  const showingTo = pagination.total === 0 ? 0 : Math.min(currentPage * itemsPerPage, pagination.total);

  useEffect(() => {
    let isMounted = true;
    const requestPerPage = 20;

    const fetchProducts = async () => {
      setIsLoading(true);
      setFetchError("");

      try {
        const res = await productApi.getAdminProducts<ProductsApiResponse>({
          page: currentPage,
          per_page: requestPerPage,
        });
        const apiProducts = extractProducts(res);
        const mapped = mapApiProducts(apiProducts);
        const apiPagination = extractPagination(res);

        if (!isMounted) return;

        setProducts(mapped);
        setPagination({
          total: apiPagination.total > 0 ? apiPagination.total : mapped.length,
          perPage: apiPagination.perPage,
          lastPage: apiPagination.lastPage,
        });
      } catch (error) {
        if (!isMounted) return;

        console.error("Error fetching products:", error);
        setFetchError("Failed to load products. Please refresh and try again.");
      } finally {
        if (isMounted) {
          setIsLoading(false);
        }
      }
    };

    fetchProducts();

    return () => {
      isMounted = false;
    };
  }, [currentPage]);

  const handleDeleteConfirm = () => {
    const productId = deleteModal.id;
    if (!productId || isDeleting) return;

    const runDelete = async () => {
      try {
        setIsDeleting(true);
        setFetchError("");
        await productApi.deleteProduct(productId);

        if (products.length === 1 && currentPage > 1) {
          setCurrentPage((prevPage) => Math.max(1, prevPage - 1));
        } else {
          setProducts((prev) => prev.filter((p) => p.id !== productId));
          setPagination((prev) => {
            const nextTotal = Math.max(0, prev.total - 1);
            return {
              ...prev,
              total: nextTotal,
              lastPage: Math.max(1, Math.ceil(nextTotal / prev.perPage)),
            };
          });
        }
      } catch (error) {
        console.error("Delete product failed:", error);
        setFetchError("Failed to delete product. Please try again.");
      } finally {
        setIsDeleting(false);
        setDeleteModal({ open: false, id: null });
      }
    };

    void runDelete();
  };

  return (
    <>
      <div className="rounded-xl border border-gray-200 bg-white dark:border-white/5 dark:bg-white/3">
        {/* Header */}
        <div className="flex flex-col gap-3 border-b border-gray-100 px-5 py-4 sm:flex-row sm:items-center sm:justify-between dark:border-white/5">
          <div>
            <h3 className="text-lg font-semibold text-gray-800 dark:text-white/90">Products</h3>
            <p className="text-sm text-gray-500 dark:text-gray-400">Manage your product inventory, stock, and pricing</p>
          </div>

          {/* Add Product Button */}
          <Link
            href="/admin/products/add"
            className="inline-flex items-center gap-2 rounded-xl bg-brand-500 px-4 py-2.5 text-sm font-medium text-white hover:bg-brand-600 transition-colors focus:outline-none focus:ring-2 focus:ring-brand-500 focus:ring-offset-2 dark:focus:ring-offset-gray-900"
          >
            <svg className="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
              <path strokeLinecap="round" strokeLinejoin="round" d="M12 4.5v15m7.5-7.5h-15" />
            </svg>
            Add Product
          </Link>
        </div>

        {fetchError && (
          <div className="mx-5 mt-4 rounded-lg border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-600 dark:border-red-500/20 dark:bg-red-500/10 dark:text-red-400">
            {fetchError}
          </div>
        )}

        {isLoading && (
          <div className="p-10 text-center">
            <p className="text-sm text-gray-500 dark:text-gray-400">Loading products...</p>
          </div>
        )}

        {!isLoading && products.length === 0 && (
          <div className="p-10 text-center">
            <h4 className="text-base font-medium text-gray-800 dark:text-white/90">Exciting new collections are coming soon!</h4>
            <p className="mt-1 text-sm text-gray-500 dark:text-gray-400">Create your first product to start building your inventory.</p>
          </div>
        )}

        {!isLoading && products.length > 0 && (
          <>

        {/* Desktop Table */}
        <div className="hidden md:block max-w-full overflow-x-auto">
          <div className="min-w-[860px]">
            <Table>
              <TableHeader className="border-b border-gray-100 dark:border-white/5">
                <TableRow>
                  <TableCell isHeader className="px-5 py-3 text-left text-theme-xs font-medium text-gray-500 dark:text-gray-400">Product</TableCell>
                  <TableCell isHeader className="px-5 py-3 text-left text-theme-xs font-medium text-gray-500 dark:text-gray-400">SKU</TableCell>
                  <TableCell isHeader className="px-5 py-3 text-left text-theme-xs font-medium text-gray-500 dark:text-gray-400">Slug</TableCell>
                  <TableCell isHeader className="px-5 py-3 text-left text-theme-xs font-medium text-gray-500 dark:text-gray-400">Tier</TableCell>
                  <TableCell isHeader className="px-5 py-3 text-left text-theme-xs font-medium text-gray-500 dark:text-gray-400">Status</TableCell>
                  <TableCell isHeader className="px-5 py-3 text-left text-theme-xs font-medium text-gray-500 dark:text-gray-400">Price</TableCell>
                  <TableCell isHeader className="px-5 py-3 text-right text-theme-xs font-medium text-gray-500 dark:text-gray-400">Actions</TableCell>
                </TableRow>
              </TableHeader>

              <TableBody className="divide-y divide-gray-100 dark:divide-white/5">
                {products.map((item) => (
                  <TableRow key={item.id}>
                    <TableCell className="px-5 py-4 text-start">
                      <div className="min-w-0">
                        <span className="block truncate text-theme-sm font-medium text-gray-800 dark:text-white/90">{item.product.name}</span>
                        <span className="block text-theme-xs text-gray-500 dark:text-gray-400">{item.product.category}</span>
                      </div>
                    </TableCell>

                    <TableCell className="px-5 py-4 text-theme-sm text-gray-500 dark:text-gray-400">{item.sku}</TableCell>
                    <TableCell className="px-5 py-4 text-theme-sm text-gray-500 dark:text-gray-400">{item.slug}</TableCell>
                    <TableCell className="px-5 py-4 text-theme-sm text-gray-500 dark:text-gray-400">{item.tier}</TableCell>

                    <TableCell className="px-5 py-4 text-theme-sm text-gray-500 dark:text-gray-400">
                      <Badge size="sm" color={item.status === "ACTIVE" ? "success" : "error"}>
                        {item.status}
                      </Badge>
                    </TableCell>

                    <TableCell className="px-5 py-4 text-theme-sm font-medium text-gray-700 dark:text-gray-300">{item.price}</TableCell>

                    {/* Action Icons */}
                    <TableCell className="px-5 py-4">
                      <div className="flex items-center justify-end gap-2">
                        {/* View */}
                        <Link
                          href={`/admin/products/${item.id}`}
                          className="flex h-8 w-8 items-center justify-center rounded-lg text-gray-400 hover:bg-blue-50 hover:text-blue-600 dark:hover:bg-blue-500/10 dark:hover:text-blue-400 transition-colors"
                          title="View product"
                        >
                          <svg className="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                            <path strokeLinecap="round" strokeLinejoin="round" d="M2.036 12.322a1.012 1.012 0 010-.639C3.423 7.51 7.36 4.5 12 4.5c4.638 0 8.573 3.007 9.963 7.178.07.207.07.431 0 .639C20.577 16.49 16.64 19.5 12 19.5c-4.638 0-8.573-3.007-9.964-7.178z" />
                            <path strokeLinecap="round" strokeLinejoin="round" d="M15 12a3 3 0 11-6 0 3 3 0 016 0z" />
                          </svg>
                        </Link>

                        {/* Edit */}
                        <Link
                          href={`/admin/products/${item.id}/edit`}
                          className="flex h-8 w-8 items-center justify-center rounded-lg text-gray-400 hover:bg-amber-50 hover:text-amber-600 dark:hover:bg-amber-500/10 dark:hover:text-amber-400 transition-colors"
                          title="Edit product"
                        >
                          <svg className="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                            <path strokeLinecap="round" strokeLinejoin="round" d="M16.862 4.487l1.687-1.688a1.875 1.875 0 112.652 2.652L10.582 16.07a4.5 4.5 0 01-1.897 1.13L6 18l.8-2.685a4.5 4.5 0 011.13-1.897l8.932-8.931zm0 0L19.5 7.125M18 14v4.75A2.25 2.25 0 0115.75 21H5.25A2.25 2.25 0 013 18.75V8.25A2.25 2.25 0 015.25 6H10" />
                          </svg>
                        </Link>

                        {/* Delete */}
                        <button
                          onClick={() => setDeleteModal({ open: true, id: item.id })}
                          className="flex h-8 w-8 items-center justify-center rounded-lg text-gray-400 hover:bg-red-50 hover:text-red-600 dark:hover:bg-red-500/10 dark:hover:text-red-400 transition-colors"
                          title="Delete product"
                        >
                          <svg className="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                            <path strokeLinecap="round" strokeLinejoin="round" d="M14.74 9l-.346 9m-4.788 0L9.26 9m9.968-3.21c.342.052.682.107 1.022.166m-1.022-.165L18.16 19.673a2.25 2.25 0 01-2.244 2.077H8.084a2.25 2.25 0 01-2.244-2.077L4.772 5.79m14.456 0a48.108 48.108 0 00-3.478-.397m-12 .562c.34-.059.68-.114 1.022-.165m0 0a48.11 48.11 0 013.478-.397m7.5 0v-.916c0-1.18-.91-2.164-2.09-2.201a51.964 51.964 0 00-3.32 0c-1.18.037-2.09 1.022-2.09 2.201v.916m7.5 0a48.667 48.667 0 00-7.5 0" />
                          </svg>
                        </button>
                      </div>
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </div>
        </div>

        {/* Mobile Cards */}
        <div className="grid gap-4 p-4 md:hidden">
          {products.map((item) => (
            <div key={item.id} className="rounded-xl border border-gray-200 bg-white p-4 dark:border-white/5 dark:bg-white/3">
              <div className="flex items-start justify-between gap-3">
                <div className="min-w-0 flex-1">
                  <h4 className="truncate text-sm font-semibold text-gray-800 dark:text-white/90">{item.product.name}</h4>
                  <p className="text-xs text-gray-500 dark:text-gray-400">{item.product.category}</p>
                </div>
                {/* Mobile Actions */}
                <div className="flex items-center gap-1">
                  <Link href={`/admin/products/${item.id}`} className="flex h-8 w-8 items-center justify-center rounded-lg text-gray-400 hover:bg-blue-50 hover:text-blue-600 transition-colors">
                    <svg className="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                      <path strokeLinecap="round" strokeLinejoin="round" d="M2.036 12.322a1.012 1.012 0 010-.639C3.423 7.51 7.36 4.5 12 4.5c4.638 0 8.573 3.007 9.963 7.178.07.207.07.431 0 .639C20.577 16.49 16.64 19.5 12 19.5c-4.638 0-8.573-3.007-9.964-7.178z" />
                      <path strokeLinecap="round" strokeLinejoin="round" d="M15 12a3 3 0 11-6 0 3 3 0 016 0z" />
                    </svg>
                  </Link>
                  <Link href={`/admin/products/${item.id}/edit`} className="flex h-8 w-8 items-center justify-center rounded-lg text-gray-400 hover:bg-amber-50 hover:text-amber-600 transition-colors">
                    <svg className="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                      <path strokeLinecap="round" strokeLinejoin="round" d="M16.862 4.487l1.687-1.688a1.875 1.875 0 112.652 2.652L10.582 16.07a4.5 4.5 0 01-1.897 1.13L6 18l.8-2.685a4.5 4.5 0 011.13-1.897l8.932-8.931z" />
                    </svg>
                  </Link>
                  <button onClick={() => setDeleteModal({ open: true, id: item.id })} className="flex h-8 w-8 items-center justify-center rounded-lg text-gray-400 hover:bg-red-50 hover:text-red-600 transition-colors">
                    <svg className="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                      <path strokeLinecap="round" strokeLinejoin="round" d="M14.74 9l-.346 9m-4.788 0L9.26 9m9.968-3.21c.342.052.682.107 1.022.166m-1.022-.165L18.16 19.673a2.25 2.25 0 01-2.244 2.077H8.084a2.25 2.25 0 01-2.244-2.077L4.772 5.79m14.456 0a48.108 48.108 0 00-3.478-.397m-12 .562c.34-.059.68-.114 1.022-.165m0 0a48.11 48.11 0 013.478-.397m7.5 0v-.916c0-1.18-.91-2.164-2.09-2.201a51.964 51.964 0 00-3.32 0c-1.18.037-2.09 1.022-2.09 2.201v.916m7.5 0a48.667 48.667 0 00-7.5 0" />
                    </svg>
                  </button>
                </div>
              </div>

              <div className="mt-4 grid grid-cols-2 gap-3">
                <div>
                  <p className="text-xs text-gray-500 dark:text-gray-400">SKU</p>
                  <p className="text-sm font-medium text-gray-800 dark:text-white/90">{item.sku}</p>
                </div>
                <div>
                  <p className="text-xs text-gray-500 dark:text-gray-400">Stock</p>
                  <p className="text-sm font-medium text-gray-800 dark:text-white/90">{item.stock}</p>
                </div>
                <div>
                  <p className="text-xs text-gray-500 dark:text-gray-400">Price</p>
                  <p className="text-sm font-medium text-gray-800 dark:text-white/90">{item.price}</p>
                </div>
                <div>
                  <p className="text-xs text-gray-500 dark:text-gray-400">Status</p>
                  <div className="mt-1">
                    <Badge size="sm" color={item.status === "ACTIVE" ? "success" : "error"}>
                      {item.status}
                    </Badge>
                  </div>
                </div>
              </div>
            </div>
          ))}
        </div>

        {/* Pagination */}
        <div className="border-t border-gray-100 px-4 py-4 sm:px-5 dark:border-white/5">
          <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
            <p className="text-sm text-gray-500 dark:text-gray-400">
              Showing{" "}
              <span className="font-medium text-gray-700 dark:text-white/90">{showingFrom}</span>{" "}
              to{" "}
              <span className="font-medium text-gray-700 dark:text-white/90">{showingTo}</span>{" "}
              of{" "}
              <span className="font-medium text-gray-700 dark:text-white/90">{pagination.total}</span>{" "}
              products
            </p>
            <div className="overflow-x-auto">
              <Pagination
                currentPage={currentPage}
                totalPages={totalPages}
                onPageChange={(page) => {
                  if (page >= 1 && page <= totalPages) setCurrentPage(page);
                }}
              />
            </div>
          </div>
        </div>

          </>
        )}
      </div>

      {/* Delete Confirmation Modal */}
      <ConfirmationModal
        isOpen={deleteModal.open}
        onClose={() => {
          if (!isDeleting) {
            setDeleteModal({ open: false, id: null });
          }
        }}
        onConfirm={handleDeleteConfirm}
        title="Delete Product"
        message="Are you sure you want to delete this product? This action is permanent and cannot be undone."
        confirmLabel={isDeleting ? "Deleting..." : "Delete"}
        cancelLabel="Cancel"
        variant="danger"
      />
    </>
  );
}