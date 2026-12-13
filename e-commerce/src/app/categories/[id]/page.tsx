import Link from "next/link";
import { FaFolder } from "react-icons/fa6";
import { FiArrowLeft } from "react-icons/fi";
import {
  getCategoryById,
  getSubcategoriesByCategory,
} from "@/api/services/category.service";
import type { Category, Subcategory } from "@/api/types/allProductsType";
import ServiceFeatures from "../../_components/ServiceFeatures/ServiceFeatures";

export default async function CategoryDetailPage({
  params,
}: PageProps<"/categories/[id]">) {
  const { id } = await params;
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
            We couldn&apos;t load this category. Please try again later.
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

  const categoryPath = `/categories/${encodeURIComponent(id)}`;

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
                <li aria-current="page" className="font-medium text-white">
                  {category.name}
                </li>
              </ol>
            </nav>

            <div className="flex items-center gap-5">
              <div className="flex size-16 shrink-0 items-center justify-center overflow-hidden rounded-2xl border border-white/15 bg-white/15 p-2 shadow-sm sm:size-[72px]">
                <img
                  src={category.image}
                  alt=""
                  className="h-full w-full rounded-lg object-contain"
                />
              </div>
              <div className="min-w-0">
                <h1 className="text-3xl font-bold tracking-tight sm:text-4xl lg:text-5xl">
                  {category.name}
                </h1>
                <p className="mt-1.5 text-sm text-white/90 sm:text-lg">
                  Choose a subcategory to browse products
                </p>
              </div>
            </div>
          </div>
        </header>

        <main className="mx-auto max-w-[1400px] px-4 pb-12 pt-8 sm:px-6 lg:px-8">
          <Link
            href="/categories"
            className="mb-7 inline-flex items-center gap-2 text-sm font-medium text-gray-600 transition hover:text-green-700"
          >
            <FiArrowLeft aria-hidden="true" />
            Back to Categories
          </Link>

          <h2 className="mb-6 text-xl font-bold text-gray-900">
            {subcategories.length}{" "}
            {subcategories.length === 1 ? "Subcategory" : "Subcategories"} in{" "}
            {category.name}
          </h2>

          {subcategories.length === 0 ? (
            <div className="rounded-2xl border border-gray-100 bg-white px-5 py-12 text-center text-gray-500 shadow-sm">
              <p>No subcategories are available for this category.</p>
            </div>
          ) : (
            <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-4">
              {subcategories.map((subcategory) => (
                <Link
                  key={subcategory._id}
                  href={`${categoryPath}/${encodeURIComponent(subcategory._id)}`}
                  aria-label={`Browse ${subcategory.name} products`}
                  className="group min-h-44 rounded-[18px] border border-gray-100 bg-white p-6 shadow-sm transition duration-300 hover:-translate-y-0.5 hover:border-green-100 hover:shadow-lg focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-green-600"
                >
                  <span className="flex size-14 items-center justify-center rounded-xl bg-green-50 text-green-600 transition-colors group-hover:bg-green-100">
                    <FaFolder size={26} aria-hidden="true" />
                  </span>
                  <span className="mt-5 block text-lg font-bold text-gray-900 transition-colors group-hover:text-green-700">
                    {subcategory.name}
                  </span>
                </Link>
              ))}
            </div>
          )}
        </main>
      </div>
      <ServiceFeatures />
    </>
  );
}
