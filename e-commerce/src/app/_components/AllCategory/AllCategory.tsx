import Link from "next/link";
import { FiArrowRight } from "react-icons/fi";
import { getAllCategories } from "@/api/services/category.service";

export default async function AllCategory() {
  let categories;
  try {
    categories = await getAllCategories();
  } catch {
    return (
      <section className="container mx-auto px-4 py-10">
        <p role="alert" className="py-10 text-center text-gray-500">
          We couldn&apos;t load categories. Please try again later.
        </p>
      </section>
    );
  }

  if (categories.length === 0) {
    return (
      <section className="container mx-auto px-4 py-10">
        <p className="mx-auto max-w-[1280px] py-10 text-center text-gray-500">
          No categories are available right now.
        </p>
      </section>
    );
  }

  return (
    <section className="container mx-auto px-4 py-10">
      <div className="grid grid-cols-2 gap-4 sm:grid-cols-3 sm:gap-6 md:grid-cols-4 lg:grid-cols-5">
        {categories.map((category) => (
          <Link
            key={category._id}
            href={`/categories/${category._id}`}
            aria-label={`View products in ${category.name}`}
            className="group rounded-2xl border border-gray-100 bg-white p-4 shadow-sm transition-all duration-300 hover:-translate-y-1 hover:border-green-200 hover:shadow-xl focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-green-600 sm:p-6"
          >
            <div className="mb-4 aspect-square overflow-hidden rounded-[12px] bg-gray-50">
              <img
                src={category.image}
                alt={category.name}
                loading="lazy"
                className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-110"
              />
            </div>

            <h3 className="text-center font-bold text-gray-900 transition-colors group-hover:text-green-600">
              {category.name}
            </h3>

            <div className="mt-2 flex justify-center opacity-0 transition-opacity group-hover:opacity-100 group-focus-visible:opacity-100">
              <span className="flex items-center gap-1 text-xs text-green-600">
                View Subcategories
                <FiArrowRight aria-hidden="true" />
              </span>
            </div>
          </Link>
        ))}
      </div>
    </section>
  );
}
