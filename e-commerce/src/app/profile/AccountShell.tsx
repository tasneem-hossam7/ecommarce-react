import Link from "next/link";
import type { ReactNode } from "react";
import { FiUser } from "react-icons/fi";
import AccountSidebar from "./AccountSidebar";

export default function AccountShell({
  children,
}: {
  children: ReactNode;
}) {
  return (
    <div className="flex-1 bg-gray-50/70">
      <header className="bg-gradient-to-r from-green-600 to-green-400 text-white">
        <div className="mx-auto max-w-[1400px] px-4 py-7 sm:px-6 sm:py-9 lg:px-8">
          <nav aria-label="Breadcrumb" className="mb-5 text-sm">
            <ol className="flex items-center gap-2 text-white/80">
              <li>
                <Link href="/" className="transition hover:text-white">
                  Home
                </Link>
              </li>
              <li aria-hidden="true">/</li>
              <li aria-current="page" className="font-medium text-white">
                My Account
              </li>
            </ol>
          </nav>

          <div className="flex items-center gap-3">
            <span className="flex size-11 shrink-0 items-center justify-center rounded-xl border border-white/15 bg-white/15">
              <FiUser className="size-5" aria-hidden="true" />
            </span>
            <div>
              <h1 className="text-2xl font-bold tracking-tight sm:text-3xl">
                My Account
              </h1>
              <p className="mt-1 text-sm text-white/90 sm:text-base">
                Manage your account and access all your settings.
              </p>
            </div>
          </div>
        </div>
      </header>

      <div className="mx-auto grid max-w-[1400px] gap-5 px-4 py-6 sm:px-6 sm:py-8 lg:grid-cols-[240px_minmax(0,1fr)] lg:gap-7 lg:px-8">
        <AccountSidebar />
        <div className="min-w-0">{children}</div>
      </div>
    </div>
  );
}
