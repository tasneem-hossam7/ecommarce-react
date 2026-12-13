import Link from "next/link";
import { getBrandById } from "@/api/services/brand.service";
import FeaturedProducts from "../../_components/Featured Products/FeaturedProducts";
import ServiceFeatures from "../../_components/ServiceFeatures/ServiceFeatures";

export default async function BrandDetailPage({
  params,
}: PageProps<"/brands/[id]">) {
  const { id } = await params;
  let brand;

  try {
    brand = await getBrandById(id);
  } catch {
    return (
      <main className="mx-auto min-h-[50vh] max-w-7xl px-4 py-16 text-center">
        <p role="alert" className="text-gray-600">
          We couldn&apos;t load this brand. Please try again later.
        </p>
        <Link href="/brands" className="mt-5 inline-block text-green-700 hover:underline">
          Back to Brands
        </Link>
      </main>
    );
  }

  return (
    <>
      <main className="min-h-full bg-gray-50">
        <section className="mx-auto max-w-[1400px] px-4 py-8 md:px-8">
          <nav aria-label="Breadcrumb" className="mb-5 flex gap-2 text-sm text-gray-500">
            <Link href="/" className="hover:text-green-700">Home</Link>
            <span aria-hidden="true">/</span>
            <Link href="/brands" className="hover:text-green-700">Brands</Link>
            <span aria-hidden="true">/</span>
            <span className="font-medium text-gray-900">{brand.name}</span>
          </nav>
          <header className="mb-5 flex items-center gap-4 rounded-xl bg-white p-5 shadow-sm">
            <img src={brand.image} alt="" className="size-20 object-contain" />
            <h1 className="text-2xl font-bold text-gray-900 sm:text-3xl">{brand.name}</h1>
          </header>
          <FeaturedProducts
            query={{ brand: brand._id }}
            title={`${brand.name} Products`}
          />
        </section>
      </main>
      <ServiceFeatures />
    </>
  );
}
