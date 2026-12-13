import Link from "next/link";
import type { ReactNode } from "react";

type CatalogPageHeroProps = {
  title: string;
  description: string;
  variant: "green" | "violet";
  icon: ReactNode;
};

const variantClasses = {
  green: "bg-gradient-to-br from-green-600 via-green-500 to-green-400",
  violet: "bg-gradient-to-br from-violet-600 via-violet-500 to-purple-400",
};

export default function CatalogPageHero({
  title,
  description,
  variant,
  icon,
}: CatalogPageHeroProps) {
  return (
    <section className={`${variantClasses[variant]} text-white`}>
      <div className="container mx-auto px-4 py-12 sm:py-16">
        <nav
          aria-label="Breadcrumb"
          className="mb-6 flex gap-2 text-sm text-white/80"
        >
          <Link href="/" className="transition-colors hover:text-white">
            Home
          </Link>
          <span aria-hidden="true">/</span>
          <span className="font-medium text-white">{title}</span>
        </nav>

        <div className="flex items-center gap-5">
          <span className="flex size-16 shrink-0 items-center justify-center rounded-2xl bg-white/20 shadow-xl ring-1 ring-white/30 backdrop-blur-sm">
            {icon}
          </span>
          <div>
            <h1 className="text-3xl font-bold tracking-tight sm:text-4xl">
              {title}
            </h1>
            <p className="mt-1 text-white/80">{description}</p>
          </div>
        </div>
      </div>
    </section>
  );
}
