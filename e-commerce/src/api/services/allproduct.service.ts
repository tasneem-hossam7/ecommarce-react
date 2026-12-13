import { getApiData } from "./api.service";
import type { Product } from "@/api/types/allProductsType";

export type ProductQuery = {
  keyword?: string;
  category?: string;
  brand?: string;
  sort?: string;
  page?: string;
  limit?: string;
  minPrice?: string;
  maxPrice?: string;
  subcategory?: string;
};

export async function getAllProduct(
  query: ProductQuery | string = {},
): Promise<Product[]> {
  const filters = typeof query === "string" ? { category: query } : query;
  const params = new URLSearchParams();

  if (filters.keyword) params.set("keyword", filters.keyword);
  if (filters.category) params.set("category[in]", filters.category);
  if (filters.brand) params.set("brand", filters.brand);
  if (filters.sort) params.set("sort", filters.sort);
  if (filters.page) params.set("page", filters.page);
  if (filters.minPrice) params.set("price[gte]", filters.minPrice);
  if (filters.maxPrice) params.set("price[lte]", filters.maxPrice);
  params.set("limit", filters.limit ?? "40");

  const data = await getApiData<unknown>(`v1/products?${params.toString()}`);

  if (!Array.isArray(data)) {
    throw new Error("Products API returned an invalid response");
  }

  const products = data as Product[];

  if (!filters.subcategory) {
    return products;
  }

  return products.filter((product) =>
    product.subcategory?.some(
      (subcategory) => subcategory._id === filters.subcategory,
    ),
  );
}

export async function getProductById(id: string): Promise<Product> {
  const data = await getApiData<unknown>(
    `v1/products/${encodeURIComponent(id)}`,
  );

  if (!data || typeof data !== "object") {
    throw new Error("Product API returned an invalid response");
  }

  return data as Product;
}