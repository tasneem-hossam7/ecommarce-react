"use client";

import { useEffect, useState } from "react";
import {
  Carousel,
  CarouselContent,
  CarouselItem,
  type CarouselApi,
} from "@/components/ui/carousel";
import Link from "next/link";

const sliderImage =
  "https://ecommerce-route-ashen.vercel.app/_next/static/media/home-slider-1.d79601a8.png";

const slides = [
  {
    title: "Fresh Products Delivered to your Door",
    subtitle: "Get 20% off your first order",
    actions: [
      {
        label: "Shop Now",
        href: "/products",
        className:
          "btn bg-white border-2 border-white/50 text-green-500 inline-block px-6 py-2 rounded-lg font-semibold hover:scale-105 transition-transform",
      },
      {
        label: "View Deals",
        href: "/products?sort=-price",
        className:
          "btn bg-transparent border-2 border-white/50 text-white ml-2 inline-block px-6 py-2 rounded-lg font-semibold hover:scale-105 transition-transform",
      },
    ],
  },
  {
    title: "Premium Quality Guaranteed",
    subtitle: "Fresh from farm to your table",
    actions: [
      {
        label: "Shop Now",
        href: "/products",
        className:
          "btn bg-white border-2 border-white/50 text-blue-500 inline-block px-4 py-2 rounded-lg font-semibold hover:scale-105 transition-transform",
      },
      {
        label: "Learn More",
        href: "/#service-features",
        className:
          "btn bg-transparent border-2 border-white/50 text-white ml-2 inline-block px-4 py-2 rounded-lg font-semibold hover:scale-105 transition-transform",
      },
    ],
  },
  {
    title: "Fast & Free Delivery",
    subtitle: "Same day delivery available",
    actions: [
      {
        label: "Order Now",
        href: "/products",
        className:
          "btn bg-white border-2 border-white/50 text-purple-500 inline-block px-4 py-2 rounded-lg font-semibold hover:scale-105 transition-transform",
      },
      {
        label: "Delivery Info",
        href: "/#service-features",
        className:
          "btn bg-transparent border-2 border-white/50 text-white ml-2 inline-block px-4 py-2 rounded-lg font-semibold hover:scale-105 transition-transform",
      },
    ],
  },
];

export default function HeroSlider() {
  const [api, setApi] = useState<CarouselApi>();
  const [current, setCurrent] = useState(0);

  useEffect(() => {
    if (!api) return;

    const updateSlide = () => {
      setCurrent(api.selectedScrollSnap());
    };

    updateSlide();
    api.on("select", updateSlide);

    return () => {
      api.off("select", updateSlide);
    };
  }, [api]);

  return (
    <section className="w-full">
      <Carousel
        setApi={setApi}
        opts={{ loop: true }}
        className="relative w-full"
      >
        <CarouselContent className="ml-0">
          {slides.map((slide) => (
            <CarouselItem key={slide.title} className="basis-full pl-0">
              <div
                className="flex h-[400px] w-full items-center justify-center bg-cover bg-center"
                style={{
                  backgroundImage: `url(${sliderImage})`,
                }}
              >
                <div className="bg-linear-to-r from-green-500/90 to-green-400/50 h-full w-full p-4 py-20 text-white">
                  <div className="container mx-auto h-full content-center px-4 md:px-8">
                    <h2 className="mb-4 max-w-96 text-3xl font-bold text-white">
                      {slide.title}
                    </h2>
                    <p>{slide.subtitle}</p>
                    <div className="mt-4">
                      {slide.actions.map((action) => (
                        <Link
                          key={action.label}
                          href={action.href}
                          className={action.className}
                        >
                          {action.label}
                        </Link>
                      ))}
                    </div>
                  </div>
                </div>
              </div>
            </CarouselItem>
          ))}
        </CarouselContent>

        <div className="absolute bottom-[9px] left-0 right-0 z-20 flex h-6 items-center justify-center gap-2">
          {slides.map((slide, index) => (
            <button
              key={slide.title}
              type="button"
              onClick={() => api?.scrollTo(index)}
              className={`h-3 rounded-full transition-all duration-300 ${
                current === index
                  ? "w-8 bg-white"
                  : "w-3 bg-white/50 hover:bg-white"
              }`}
              aria-label={`Go to slide ${index + 1}`}
              aria-current={current === index}
            />
          ))}
        </div>
      </Carousel>
    </section>
  );
}
