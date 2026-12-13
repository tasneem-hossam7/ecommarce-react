import { getApiData } from "./api.service";
import type { Category, Subcategory } from "../types/allProductsType";

export async function getAllCategories(): Promise<Category[]> {
  const data = await getApiData<unknown>("v1/categories");

  if (!Array.isArray(data)) {
    throw new Error("Categories API returned an invalid response");
  }

  return data as Category[];
}

export async function getCategoryById(id: string): Promise<Category> {
  const data = await getApiData<unknown>(
    `v1/categories/${encodeURIComponent(id)}`,
  );

  if (!data || typeof data !== "object") {
    throw new Error("Category API returned an invalid response");
  }

  return data as Category;
}

export async function getSubcategoriesByCategory(
  categoryId: string,
): Promise<Subcategory[]> {
  const data = await getApiData<unknown>(
    `v1/subcategories?category=${encodeURIComponent(categoryId)}`,
  );

  if (!Array.isArray(data)) {
    throw new Error("Subcategories API returned an invalid response");
  }

  return (data as Subcategory[]).filter(
    (subcategory) => subcategory.category === categoryId,
  );
}