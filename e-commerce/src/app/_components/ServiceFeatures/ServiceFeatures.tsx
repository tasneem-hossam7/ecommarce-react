import {
  Headphones,
  RotateCcw,
  ShieldCheck,
  Truck,
} from "lucide-react";

const services = [
  {
    icon: Truck,
    title: "Free Shipping",
    description: "On orders over 500 EGP",
  },
  {
    icon: RotateCcw,
    title: "Easy Returns",
    description: "14-day return policy",
  },
  {
    icon: ShieldCheck,
    title: "Secure Payment",
    description: "100% secure transactions",
  },
  {
    icon: Headphones,
    title: "24/7 Support",
    description: "Dedicated support team",
  },
];

export default function ServiceFeatures() {
  return (
    <section
      id="service-features"
      className="w-full bg-emerald-50 py-[5px] lg:py-2"
    >
      <div className="container mx-auto px-4">
        <div className="grid grid-cols-1 gap-y-4 sm:grid-cols-2 sm:gap-5 lg:grid-cols-4">
          {services.map(({ icon: Icon, ...service }) => (
            <div
              key={service.title}
              className="flex items-center gap-3 rounded-xl p-2 lg:gap-4 lg:p-3"
            >
              <span className="flex size-12 shrink-0 items-center justify-center rounded-xl bg-emerald-100 text-emerald-700 lg:size-14">
                <Icon className="size-6" aria-hidden="true" />
              </span>
              <span>
                <span className="block font-semibold text-slate-900">
                  {service.title}
                </span>
                <span className="mt-1 block text-sm text-slate-500">
                  {service.description}
                </span>
              </span>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
