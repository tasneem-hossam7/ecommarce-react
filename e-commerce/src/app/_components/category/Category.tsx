import React from 'react';
import { getAllCategories } from '@/api/services/category.service';
import Link from "next/link";

export default async function HomeCategories() {
  let allCategories;
  try {
    allCategories = await getAllCategories();
  } catch {
    return (
      <section className="container mx-auto px-4 py-10">
        <p role="alert" className="text-center text-gray-500">
          We couldn&apos;t load categories. Please try again later.
        </p>
      </section>
    );
  }

  return (
    <section className="container mx-auto px-4 py-10 lg:py-9">

      <div className="mb-10 flex flex-wrap items-center justify-between gap-3 lg:mb-10">
        <h2 className="relative whitespace-nowrap pl-5 text-2xl font-bold text-slate-800 sm:text-3xl">
        <span className="absolute left-0 top-0 h-full w-1.5 bg-green-600 [clip-path:polygon(0_0,100%_10%,100%_90%,0_100%)]"></span>
           Shop By <span className="text-green-600">Category</span>
        </h2>
        <Link
          href="/categories"
          className="shrink-0 text-sm font-medium text-green-700 hover:text-green-800 sm:text-base"
        >
          View All Categories <span aria-hidden="true">→</span>
        </Link>
      </div>

      <div className="grid grid-cols-2 gap-x-4 gap-y-5 sm:grid-cols-3 lg:grid-cols-4 lg:gap-y-4 xl:grid-cols-6">

        {allCategories?.map((category) => (
          <Link
            key={category._id}
            href={`/categories/${category._id}`}
            aria-label={`Browse ${category.name}`}
            className="group flex h-[148px] flex-col items-center justify-center rounded-lg bg-white p-4 text-center shadow-sm transition hover:shadow-md lg:h-[180px]"
          >
            <div className="mb-2 size-20 overflow-hidden rounded-full">
              <img
                src={category.image}
                alt={category.name}
                className="w-full h-full object-cover"
              />
            </div>

            <h3 className="text-base text-slate-800 text-center font-medium">
              {category.name}
            </h3>
          </Link>
        ))}

      </div>
    </section>
  );
}