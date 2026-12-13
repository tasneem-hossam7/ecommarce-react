import { FaLayerGroup } from "react-icons/fa6";
import AllCategory from "../_components/AllCategory/AllCategory";
import CatalogPageHero from "../_components/CatalogPageHero/CatalogPageHero";
import ServiceFeatures from "../_components/ServiceFeatures/ServiceFeatures";

export default function CategoriesPage() {
  return (
    <>
      <main className="min-h-full bg-gray-50/50">
        <CatalogPageHero
          title="All Categories"
          description="Browse our wide range of product categories"
          variant="green"
          icon={<FaLayerGroup className="size-8 sm:size-10" aria-hidden="true" />}
        />
        <AllCategory />
      </main>
      <ServiceFeatures />
    </>
  );
}
