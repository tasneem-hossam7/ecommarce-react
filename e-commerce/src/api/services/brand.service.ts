import { getApiData } from "./api.service";
import type { Brand } from "../types/allProductsType";

export async function getAllBrands(): Promise<Brand[]> {
  const data = await getApiData<unknown>("v1/brands?limit=100");

  if (!Array.isArray(data)) {
    throw new Error("Brands API returned an invalid response");
  }

  return data as Brand[];
}

export async function getBrandById(id: string): Promise<Brand> {
  const data = await getApiData<unknown>(
    `v1/brands/${encodeURIComponent(id)}`,
  );

  if (!data || typeof data !== "object") {
    throw new Error("Brand API returned an invalid response");
  }

  return data as Brand;
}
