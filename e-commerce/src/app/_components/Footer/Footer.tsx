import Link from "next/link";
import { getAllCategories } from "@/api/services/category.service";
import type { Category } from "@/api/types/allProductsType";
import {
  FaEnvelope,
  FaLocationDot,
  FaPhone,
} from "react-icons/fa6";
import { GiShoppingCart } from "react-icons/gi";

type FooterSection = {
  title: string;
  links: { label: string; href?: string }[];
};

const sections: FooterSection[] = [
  {
    title: "Account",
    links: [
      { label: "My Account", href: "/profile" },
      { label: "Order History", href: "/profile/orders" },
      { label: "Wishlist", href: "/wishlist" },
      { label: "Shopping Cart", href: "/cart" },
      { label: "Sign In", href: "/login" },
      { label: "Create Account", href: "/register" },
    ],
  },
  {
    title: "Support",
    links: [
      { label: "Contact Us", href: "/contact" },
      { label: "Help Center", href: "mailto:support@freshcart.com?subject=Help" },
      { label: "Shipping Info", href: "/products" },
      {
        label: "Returns & Refunds",
        href: "mailto:support@freshcart.com?subject=Returns",
      },
      { label: "Track Order", href: "/profile/orders" },
    ],
  },
  {
    title: "Legal",
    links: [
      { label: "Privacy Policy" },
      { label: "Terms of Service" },
      { label: "Cookie Policy" },
    ],
  },
];

export default async function Footer() {
  let categories: Category[] = [];
  let categoriesUnavailable = false;

  try {
    categories = await getAllCategories();
  } catch {
    categoriesUnavailable = true;
  }

  const footerSections: FooterSection[] = [
    {
      title: "Shop",
      links: [
        { label: "All Products", href: "/products" },
        { label: "Categories", href: "/categories" },
        { label: "Brands", href: "/brands" },
        ...categories.slice(0, 3).map((category) => ({
          label: category.name,
          href: `/categories/${category._id}`,
        })),
        ...(categoriesUnavailable
          ? [{ label: "Category links are temporarily unavailable." }]
          : []),
      ],
    },
    ...sections,
  ];

  return (
    <footer className="mt-auto w-full bg-[#101827] text-gray-400">
      <div className="container mx-auto px-4 py-12">
        <div className="grid grid-cols-1 gap-8 md:grid-cols-2 lg:grid-cols-12 lg:gap-12">
          <div className="min-w-0 lg:col-span-4">
            <Link
              href="/"
              className="mb-6 inline-flex items-center gap-3 rounded-xl bg-white px-5 py-3 text-3xl font-bold text-[#263542]"
            >
              <GiShoppingCart className="text-3xl text-green-600" />
              FreshCart
            </Link>

            <p className="mb-6 max-w-md text-base leading-[1.8]">
              FreshCart is your one-stop destination for quality products. From
              fashion to electronics, we bring you the best brands at competitive
              prices with a seamless shopping experience.
            </p>

            <div className="space-y-3 text-base">
              <a
                href="tel:+18001234567"
                className="flex items-center gap-4 transition hover:text-white"
              >
                <FaPhone className="shrink-0 text-lg text-green-500" />
                <span>+1 (800) 123-4567</span>
              </a>
              <a
                href="mailto:support@freshcart.com"
                className="flex items-center gap-4 transition hover:text-white"
              >
                <FaEnvelope className="shrink-0 text-lg text-green-500" />
                <span>support@freshcart.com</span>
              </a>
              <div className="flex items-center gap-4">
                <FaLocationDot className="shrink-0 text-lg text-green-500" />
                <span>123 Commerce Street, New York, NY 10001</span>
              </div>
            </div>
          </div>

          {footerSections.map((section) => (
            <div key={section.title} className="min-w-0 lg:col-span-2">
              <h2 className="mb-6 text-lg font-semibold text-white">
                {section.title}
              </h2>
              <ul className="space-y-4 text-sm">
                {section.links.map((item) => (
                  <li key={item.label}>
                    {item.href ? (
                      <Link
                        href={item.href}
                        className="transition-colors hover:text-green-500"
                      >
                        {item.label}
                      </Link>
                    ) : (
                      <span>{item.label}</span>
                    )}
                  </li>
                ))}
              </ul>
            </div>
          ))}
        </div>
      </div>

      <div className="border-t border-gray-800">
        <div className="container mx-auto flex max-w-[1280px] flex-col items-center justify-between gap-5 px-4 py-[18px] text-sm md:flex-row md:py-5">
          <p>© 2026 FreshCart. All rights reserved.</p>
          <div className="flex items-center gap-3" aria-label="Accepted payment methods">
            {["Visa", "Mastercard", "PayPal"].map((payment) => (
              <span
                key={payment}
                className="rounded bg-white px-2 py-1 font-semibold text-gray-800"
              >
                {payment}
              </span>
            ))}
          </div>
        </div>
      </div>
    </footer>
  );
}
