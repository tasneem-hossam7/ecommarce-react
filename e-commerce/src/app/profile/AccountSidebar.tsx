"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import {
  FiHeart,
  FiMapPin,
  FiPackage,
  FiSettings,
} from "react-icons/fi";

const links = [
  { href: "/profile/orders", label: "My Orders", icon: FiPackage },
  { href: "/wishlist", label: "My Wishlist", icon: FiHeart },
  { href: "/profile/addresses", label: "My Addresses", icon: FiMapPin },
  { href: "/profile/settings", label: "Account Settings", icon: FiSettings },
];

export default function AccountSidebar() {
  const pathname = usePathname();

  return (
    <aside className="h-fit rounded-2xl border border-gray-100 bg-white p-4 shadow-sm">
      <h2 className="mb-3 px-2 text-sm font-semibold text-gray-900">
        My Account
      </h2>
      <nav
        aria-label="Account navigation"
        className="grid grid-cols-2 gap-2 sm:grid-cols-4 lg:grid-cols-1"
      >
        {links.map(({ href, label, icon: Icon }) => {
          const active =
            pathname === href || pathname.startsWith(`${href}/`);

          return (
            <Link
              key={href}
              href={href}
              aria-current={active ? "page" : undefined}
              className={`flex min-h-11 items-center gap-2 rounded-xl px-3 py-2 text-sm font-medium transition-colors ${
                active
                  ? "bg-green-600 text-white shadow-sm"
                  : "text-gray-600 hover:bg-green-50 hover:text-green-700"
              }`}
            >
              <Icon className="size-4 shrink-0" aria-hidden="true" />
              <span>{label}</span>
            </Link>
          );
        })}
      </nav>
    </aside>
  );
}
