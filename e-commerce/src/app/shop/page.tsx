import Link from "next/link";
import {
  getAllCategories,
  getSubcategoriesByCategory,
} from "@/api/services/category.service";
import { getAllBrands } from "@/api/services/brand.service";
import CatalogPageHero from "../_components/CatalogPageHero/CatalogPageHero";
import FeaturedProducts from "../_components/Featured Products/FeaturedProducts";
import ServiceFeatures from "../_components/ServiceFeatures/ServiceFeatures";
import type { ProductQuery } from "@/api/services/allproduct.service";
import type { Brand, Category, Subcategory } from "@/api/types/allProductsType";
import { FaBoxOpen, FaChevronDown } from "react-icons/fa6";

export default async function Page({
  searchParams,
}: PageProps<"/shop">) {
  const params = await searchParams;
  const first = (value: string | string[] | undefined) =>
    Array.isArray(value) ? value[0] : value;
  const categoryId = first(params.category);
  const subcategoryId = first(params.subcategory);
  const brandId = first(params.brand);
  const keyword = first(params.keyword);
  const sort = first(params.sort);
  const minPrice = first(params.minPrice);
  const maxPrice = first(params.maxPrice);
  const query: ProductQuery = {
    category: categoryId,
    subcategory: subcategoryId,
    brand: brandId,
    keyword,
    sort,
    minPrice,
    maxPrice,
    page: first(params.page),
  };
  let categories: Category[] = [];
  let brands: Brand[] = [];
  let subcategories: Subcategory[] = [];
  let filtersFailed = false;
  try {
    [categories, brands] = await Promise.all([
      getAllCategories(),
      getAllBrands(),
    ]);
    if (categoryId) {
      subcategories = await getSubcategoriesByCategory(categoryId);
    }
  } catch {
    filtersFailed = true;
  }
  const categoryName = categories.find((item) => item._id === categoryId)?.name;
  const subcategoryName = subcategories.find(
    (item) => item._id === subcategoryId,
  )?.name;
  const brandName = brands.find((item) => item._id === brandId)?.name;
  const pageTitle = subcategoryName
    ? `Products in ${subcategoryName}`
    : categoryName
      ? `${categoryName} Products`
      : brandName
        ? `${brandName} Products`
        : keyword
          ? `Search results for "${keyword}"`
          : "All Products";
  const filterPanel = (
    <details className="group relative z-20">
      <summary className="flex h-10 cursor-pointer list-none items-center gap-2 rounded-lg border border-gray-200 bg-white px-3 text-sm font-medium text-gray-800 shadow-sm marker:hidden">
          Filters
          <FaChevronDown
            className="transition-transform group-open:rotate-180"
            aria-hidden="true"
          />
      </summary>
      <form
          action="/products"
          className="absolute right-0 top-full z-30 mt-2 grid max-h-[70vh] w-[calc(100vw-2rem)] grid-cols-1 gap-4 overflow-y-auto rounded-xl border border-gray-200 bg-white p-4 shadow-xl sm:w-[min(90vw,900px)] sm:grid-cols-2 lg:grid-cols-4"
      >
          <label className="text-sm font-medium text-gray-700 lg:col-span-2">
            Search products
            <input
              name="keyword"
              defaultValue={keyword}
              className="mt-2 h-10 w-full rounded-lg border border-gray-300 px-3 font-normal outline-none focus:border-green-600"
            />
          </label>
          <label className="text-sm font-medium text-gray-700">
            Category
            <select
              name="category"
              defaultValue={categoryId ?? ""}
              className="mt-2 h-10 w-full rounded-lg border border-gray-300 bg-white px-3 font-normal"
            >
              <option value="">All categories</option>
              {categories.map((category) => (
                <option key={category._id} value={category._id}>
                  {category.name}
                </option>
              ))}
            </select>
          </label>
          <label className="text-sm font-medium text-gray-700">
            Subcategory
            <select
              name="subcategory"
              defaultValue={subcategoryId ?? ""}
              disabled={!categoryId || subcategories.length === 0}
              className="mt-2 h-10 w-full rounded-lg border border-gray-300 bg-white px-3 font-normal disabled:bg-gray-100"
            >
              <option value="">All subcategories</option>
              {subcategories.map((subcategory) => (
                <option key={subcategory._id} value={subcategory._id}>
                  {subcategory.name}
                </option>
              ))}
            </select>
          </label>
          <label className="text-sm font-medium text-gray-700">
            Brand
            <select
              name="brand"
              defaultValue={brandId ?? ""}
              className="mt-2 h-10 w-full rounded-lg border border-gray-300 bg-white px-3 font-normal"
            >
              <option value="">All brands</option>
              {brands.map((brand) => (
                <option key={brand._id} value={brand._id}>
                  {brand.name}
                </option>
              ))}
            </select>
          </label>
          <label className="text-sm font-medium text-gray-700">
            Sort by
            <select
              name="sort"
              defaultValue={sort ?? ""}
              className="mt-2 h-10 w-full rounded-lg border border-gray-300 bg-white px-3 font-normal"
            >
              <option value="">Recommended</option>
              <option value="-price">Price: high to low</option>
              <option value="price">Price: low to high</option>
              <option value="-createdAt">Newest</option>
              <option value="-ratingsAverage">Top rated</option>
            </select>
          </label>
          <div className="grid grid-cols-2 gap-3 lg:col-span-2">
            <label className="text-sm font-medium text-gray-700">
              Min price
              <input
                name="minPrice"
                type="number"
                min="0"
                defaultValue={minPrice}
                className="mt-2 h-10 w-full rounded-lg border border-gray-300 px-2 font-normal"
              />
            </label>
            <label className="text-sm font-medium text-gray-700">
              Max price
              <input
                name="maxPrice"
                type="number"
                min="0"
                defaultValue={maxPrice}
                className="mt-2 h-10 w-full rounded-lg border border-gray-300 px-2 font-normal"
              />
            </label>
          </div>
          <div className="flex items-center gap-4 sm:col-span-2 lg:col-span-4">
            <button
              type="submit"
              className="rounded-lg bg-green-700 px-5 py-2.5 font-semibold text-white transition-colors hover:bg-green-800"
            >
              Apply filters
            </button>
            <Link
              href="/products"
              className="text-sm font-medium text-gray-600 hover:text-green-700"
            >
              Clear filters
            </Link>
          </div>
      </form>
    </details>
  );

  return (
    <>
      <CatalogPageHero
        title={pageTitle}
        description="Explore our complete product collection"
        variant="green"
        icon={<FaBoxOpen size={36} aria-hidden="true" />}
      />

      {filtersFailed && (
        <p role="alert" className="mx-auto mt-4 max-w-[1400px] px-4 text-sm text-red-600 md:px-8">
          Product filters could not be loaded. You can still browse products.
        </p>
      )}
      <FeaturedProducts
        query={query}
        categoryName={categoryName}
        title={subcategoryName || (brandName && !categoryName) ? pageTitle : undefined}
        showHeading={false}
        showCount
        filterPanel={filterPanel}
      />
      <ServiceFeatures />
    </>
  );
}
