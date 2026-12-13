import Link from "next/link";
import { FaTags } from "react-icons/fa6";
import { getAllBrands } from "@/api/services/brand.service";
import CatalogPageHero from "../_components/CatalogPageHero/CatalogPageHero";
import ServiceFeatures from "../_components/ServiceFeatures/ServiceFeatures";

export default async function BrandsPage() {
  let brands;
  try {
    brands = await getAllBrands();
  } catch {
    return (
      <>
        <main className="min-h-full bg-gray-50/50">
          <CatalogPageHero
            title="Top Brands"
            description="Shop from your favorite brands"
            variant="violet"
            icon={<FaTags className="size-8 sm:size-10" aria-hidden="true" />}
          />
          <p
            role="alert"
            className="mx-auto max-w-7xl px-4 py-16 text-center text-gray-600"
          >
            We couldn&apos;t load brands. Please try again later.
          </p>
        </main>
        <ServiceFeatures />
      </>
    );
  }

  return (
    <>
      <main className="min-h-full bg-gray-50/50">
        <CatalogPageHero
          title="Top Brands"
          description="Shop from your favorite brands"
          variant="violet"
          icon={<FaTags className="size-8 sm:size-10" aria-hidden="true" />}
        />
        <section className="container mx-auto px-4 py-10">
          {brands.length === 0 ? (
            <p className="mt-10 rounded-xl bg-white px-5 py-10 text-center text-gray-500">
              No brands are available right now.
            </p>
          ) : (
            <div className="grid grid-cols-2 gap-4 sm:grid-cols-3 sm:gap-5 md:grid-cols-4 lg:grid-cols-6">
              {brands.map((brand) => (
                <Link
                  key={brand._id}
                  href={`/brands/${brand._id}`}
                  aria-label={`Browse ${brand.name} products`}
                  className="group rounded-2xl border border-gray-100 bg-white p-4 shadow-sm transition-all duration-300 hover:-translate-y-1 hover:border-violet-200 hover:shadow-xl sm:p-5"
                >
                  <div className="mb-3 flex aspect-square items-center justify-center overflow-hidden rounded-xl bg-gray-50 p-4">
                    <img
                      src={brand.image}
                      alt={brand.name}
                      loading="lazy"
                      className="h-full w-full object-contain transition-transform duration-500 group-hover:scale-110"
                    />
                  </div>
                  <h2 className="truncate text-center text-sm font-semibold text-gray-900 transition-colors group-hover:text-violet-600">
                    {brand.name}
                  </h2>
                  <div className="mt-1.5 flex justify-center opacity-0 transition-opacity group-hover:opacity-100">
                    <span className="text-xs text-violet-600">View Products</span>
                  </div>
                </Link>
              ))}
            </div>
          )}
        </section>
      </main>
      <ServiceFeatures />
    </>
  );
}
