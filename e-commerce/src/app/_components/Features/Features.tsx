import {
  Headphones,
  RotateCcw,
  ShieldCheck,
  Truck,
} from "lucide-react";

const features = [
  {
    title: "Free Shipping",
    description: "On orders over 500 EGP",
    icon: Truck,
    iconColor: "text-blue-600",
    bgColor: "bg-blue-50",
  },
  {
    title: "Secure Payment",
    description: "100% secure transactions",
    icon: ShieldCheck,
    iconColor: "text-emerald-600",
    bgColor: "bg-emerald-50",
  },
  {
    title: "Easy Returns",
    description: "14-day return policy",
    icon: RotateCcw,
    iconColor: "text-orange-500",
    bgColor: "bg-orange-50",
  },
  {
    title: "24/7 Support",
    description: "Dedicated support team",
    icon: Headphones,
    iconColor: "text-purple-600",
    bgColor: "bg-purple-50",
  },
];

export default function Features() {
  return (
    <section className="w-full bg-gray-50 px-4 py-[30px]">
      <div className="mx-auto grid max-w-[1280px] grid-cols-1 gap-3 sm:grid-cols-2 md:gap-4 lg:grid-cols-4">
        {features.map(({ icon: Icon, ...feature }) => (
          <div
            key={feature.title}
            className="flex min-h-[84px] items-center gap-4 rounded-2xl border border-gray-100 bg-white px-4 py-3 shadow-sm sm:px-5"
          >
            <span
              className={`flex size-14 shrink-0 items-center justify-center rounded-full ${feature.bgColor} ${feature.iconColor}`}
            >
              <Icon className="size-7" aria-hidden="true" />
            </span>
            <span>
              <span className="block font-semibold text-gray-900">
                {feature.title}
              </span>
              <span className="mt-1 block text-sm text-gray-500">
                {feature.description}
              </span>
            </span>
          </div>
        ))}
      </div>
    </section>
  );
}
