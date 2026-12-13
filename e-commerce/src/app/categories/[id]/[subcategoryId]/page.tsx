import Link from "next/link";
import { Filter, Layers3, X } from "lucide-react";
import {
  getCategoryById,
  getSubcategoriesByCategory,
} from "@/api/services/category.service";
import type { ProductQuery } from "@/api/services/allproduct.service";
import type { Category, Subcategory } from "@/api/types/allProductsType";
import FeaturedProducts from "../../../_components/Featured Products/FeaturedProducts";
import ServiceFeatures from "../../../_components/ServiceFeatures/ServiceFeatures";

export default async function SubcategoryProductsPage({
  params,
  searchParams,
}: PageProps<"/categories/[id]/[subcategoryId]">) {
  const [{ id, subcategoryId }, search] = await Promise.all([
    params,
    searchParams,
  ]);
  const page = Array.isArray(search.page) ? search.page[0] : search.page;
  let category: Category;
  let subcategories: Subcategory[];

  try {
    [category, subcategories] = await Promise.all([
      getCategoryById(id),
      getSubcategoriesByCategory(id),
    ]);
  } catch {
    return (
      <>
        <main className="mx-auto flex min-h-[50vh] max-w-7xl flex-col items-center justify-center px-4 py-16 text-center">
          <p role="alert" className="text-gray-600">
            We couldn&apos;t load this subcategory. Please try again later.
          </p>
          <Link
            href="/categories"
            className="mt-5 inline-block font-medium text-green-700 hover:underline"
          >
            Back to Categories
          </Link>
        </main>
        <ServiceFeatures />
      </>
    );
  }

  const subcategory = subcategories.find(
    (item) => item._id === subcategoryId,
  );
  const categoryPath = `/categories/${encodeURIComponent(id)}`;

  if (!subcategory) {
    return (
      <>
        <main className="mx-auto flex min-h-[50vh] max-w-7xl flex-col items-center justify-center px-4 py-16 text-center">
          <p role="alert" className="text-gray-600">
            This subcategory does not belong to {category.name}.
          </p>
          <Link
            href={categoryPath}
            className="mt-5 inline-block font-medium text-green-700 hover:underline"
          >
            Back to {category.name}
          </Link>
        </main>
        <ServiceFeatures />
      </>
    );
  }

  const query: ProductQuery = {
    category: id,
    subcategory: subcategory._id,
    page,
    limit: "40",
  };
  const subcategoryPath = `${categoryPath}/${encodeURIComponent(subcategory._id)}`;

  return (
    <>
      <div className="min-h-full bg-slate-50">
        <header className="bg-gradient-to-r from-green-600 to-green-400 text-white">
          <div className="mx-auto max-w-[1400px] px-4 py-9 sm:px-6 sm:py-12 lg:px-8 lg:py-14">
            <nav aria-label="Breadcrumb" className="mb-6 text-sm">
              <ol className="flex flex-wrap items-center gap-2 text-white/80">
                <li>
                  <Link href="/" className="transition hover:text-white">
                    Home
                  </Link>
                </li>
                <li aria-hidden="true">/</li>
                <li>
                  <Link
                    href="/categories"
                    className="transition hover:text-white"
                  >
                    Categories
                  </Link>
                </li>
                <li aria-hidden="true">/</li>
                <li>
                  <Link
                    href={categoryPath}
                    className="transition hover:text-white"
                  >
                    {category.name}
                  </Link>
                </li>
                <li aria-hidden="true">/</li>
                <li aria-current="page" className="font-medium text-white">
                  {subcategory.name}
                </li>
              </ol>
            </nav>

            <div className="flex items-center gap-5">
              <div className="flex size-16 shrink-0 items-center justify-center overflow-hidden rounded-2xl border border-white/15 bg-white/15 p-2 shadow-sm sm:size-[72px]">
                <img
                  src={subcategory.image || category.image}
                  alt=""
                  className="h-full w-full rounded-lg object-contain"
                />
              </div>
              <div className="min-w-0">
                <h1 className="text-3xl font-bold tracking-tight sm:text-4xl lg:text-5xl">
                  {subcategory.name}
                </h1>
                <p className="mt-1.5 text-sm text-white/90 sm:text-lg">
                  Browse products in {subcategory.name}
                </p>
              </div>
            </div>
          </div>
        </header>

        <main className="mx-auto max-w-[1400px] px-4 pb-10 pt-7 sm:px-6 lg:px-8">
          <section
            aria-label="Active filters"
            className="flex flex-wrap items-center gap-x-3 gap-y-2"
          >
            <div className="inline-flex items-center gap-2 text-sm font-medium text-gray-600">
              <Filter className="size-4" aria-hidden="true" />
              <span>Active Filters:</span>
            </div>
            <Link
              href={categoryPath}
              aria-label={`Remove ${subcategory.name} subcategory filter`}
              className="inline-flex min-h-8 items-center gap-2 rounded-full bg-green-100 px-3 py-1 text-sm font-medium text-green-700 transition hover:bg-green-200"
            >
              <Layers3 className="size-3.5" aria-hidden="true" />
              {subcategory.name}
              <X className="size-3.5" aria-hidden="true" />
            </Link>
            <Link
              href="/products"
              className="text-sm font-medium text-gray-500 underline decoration-gray-300 underline-offset-2 transition hover:text-green-700"
            >
              Clear all
            </Link>
          </section>

          <FeaturedProducts
            query={query}
            showHeading={false}
            showCount
            gridVariant="category"
            showCompare
            paginationPath={subcategoryPath}
          />
        </main>
      </div>
      <ServiceFeatures />
    </>
  );
}
