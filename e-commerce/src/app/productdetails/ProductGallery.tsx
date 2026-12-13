"use client";

import { useState } from "react";

type ProductGalleryProps = {
  title: string;
  images: string[];
};

export default function ProductGallery({ title, images }: ProductGalleryProps) {
  const [selectedImage, setSelectedImage] = useState(images[0] ?? "");

  return (
    <div className="min-w-0 w-full rounded-xl border border-gray-100 bg-white p-3 shadow-sm sm:p-4">
      <div className="flex h-[340px] items-center justify-center overflow-hidden rounded-lg bg-gray-50 sm:h-[400px] lg:h-[350px]">
        <img
          src={selectedImage}
          alt={title}
          className="h-full w-full object-contain p-3 sm:p-5"
        />
      </div>

      <div
        role="group"
        aria-label="Product images"
        className="mt-3 flex gap-2 overflow-x-auto pb-1 [scrollbar-width:none] [&::-webkit-scrollbar]:hidden"
      >
        {images.map((image, index) => (
          <button
            key={`${image}-${index}`}
            type="button"
            onClick={() => setSelectedImage(image)}
            aria-label={`Show product image ${index + 1}`}
            aria-pressed={selectedImage === image}
            className={`h-24 w-[72px] shrink-0 cursor-pointer overflow-hidden rounded-md border-2 bg-gray-50 p-1.5 transition sm:h-28 sm:w-[84px] lg:h-32 lg:w-[88px] ${
              selectedImage === image
                ? "border-blue-500"
                : "border-transparent hover:border-gray-300"
            }`}
          >
            <img src={image} alt="" className="h-full w-full object-contain" />
          </button>
        ))}
      </div>
    </div>
  );
}
