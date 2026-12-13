"use client";
import { useRef, useState } from "react";
import Link from "next/link";
import { useSession, signOut } from "next-auth/react";
import { usePathname } from "next/navigation";
import { getAllCategories } from "@/api/services/category.service";
import type { Category } from "@/api/types/allProductsType";

import {
  FiMail,
  FiPhone,
  FiUser,
  FiChevronDown,
  FiHeart,
  FiHeadphones,
  FiSearch,
  FiTruck,
  FiGift,
  FiShoppingCart,
  FiMenu,
  FiX,
  FiLogOut,
} from "react-icons/fi";

import { GiShoppingCart } from "react-icons/gi";

export default function Navbar({
  cartCount = 0,
  wishlistCount = 0,
}: {
  cartCount?: number;
  wishlistCount?: number;
}) {
  const [isOpen, setIsOpen] = useState(false);
  const [categories, setCategories] = useState<Category[]>([]);
  const [categoriesStatus, setCategoriesStatus] = useState<
    "idle" | "loading" | "loaded" | "empty" | "error"
  >("idle");
  const [isDesktopCategoriesOpen, setIsDesktopCategoriesOpen] = useState(false);
  const [isMobileCategoriesOpen, setIsMobileCategoriesOpen] = useState(false);
  const categoriesRequest = useRef<Promise<Category[] | undefined> | null>(null);
  const categoriesLoaded = useRef(false);

  const { data: session, status } = useSession();
  const pathname = usePathname();

  function isActive(href: string) {
    return href === "/"
      ? pathname === href
      : pathname === href || pathname.startsWith(`${href}/`);
  }

  function loadCategories() {
    if (categoriesRequest.current || categoriesLoaded.current) {
      return;
    }

    setCategoriesStatus("loading");
    const request = getAllCategories();
    categoriesRequest.current = request;

    void request
      .then((result) => {
        if (result === undefined) {
          setCategoriesStatus("error");
          return;
        }

        setCategories(result);
        categoriesLoaded.current = true;
        setCategoriesStatus(result.length > 0 ? "loaded" : "empty");
      })
      .catch(() => {
        setCategoriesStatus("error");
      })
      .finally(() => {
        categoriesRequest.current = null;
      });
  }

  function openDesktopCategories() {
    setIsDesktopCategoriesOpen(true);
    loadCategories();
  }

  function toggleDesktopCategories() {
    if (isDesktopCategoriesOpen) {
      setIsDesktopCategoriesOpen(false);
    } else {
      openDesktopCategories();
    }
  }

  function closeMenu() {
    setIsOpen(false);
    setIsMobileCategoriesOpen(false);
    setIsDesktopCategoriesOpen(false);
  }

  function renderCategoryOptions(isMobile: boolean) {
    const optionClassName = isMobile
      ? "block rounded-lg px-4 py-2.5 text-gray-600 transition-colors hover:bg-green-50 hover:text-green-700 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-green-600"
      : "block px-4 py-2.5 text-gray-600 transition-colors hover:bg-green-50 hover:text-green-700 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-green-600";

    if (categoriesStatus === "idle" || categoriesStatus === "loading") {
      return (
        <p role="status" className="px-4 py-2.5 text-sm text-gray-500">
          Loading categories...
        </p>
      );
    }

    if (categoriesStatus === "error") {
      return (
        <div role="alert" className="px-4 py-2.5 text-sm text-red-600">
          <p>Categories couldn&apos;t be loaded.</p>
          <button
            type="button"
            onClick={loadCategories}
            className="mt-2 font-semibold underline underline-offset-2"
          >
            Try again
          </button>
        </div>
      );
    }

    if (categoriesStatus === "empty") {
      return (
        <p className="px-4 py-2.5 text-sm text-gray-500">
          No categories are available.
        </p>
      );
    }

    return categories.map((category) => (
      <Link
        key={category._id}
        href={`/categories/${category._id}`}
        onClick={closeMenu}
        className={optionClassName}
      >
        {category.name}
      </Link>
    ));
  }

  return (
    <>
      {/* Top Bar */}
      <div className="hidden w-full border-b border-gray-200 xl:block">
        <div className="mx-auto flex h-12 w-full max-w-[1600px] items-center justify-between px-4 text-[15px] text-gray-600">

          <div className="flex items-center gap-8 2xl:gap-12">
            <div className="flex items-center gap-2">
              <FiTruck className="text-green-600" aria-hidden="true" />
              <span>Free Shipping on Orders 500 EGP</span>
            </div>
            <div className="flex items-center gap-2">
              <FiGift className="text-green-600" aria-hidden="true" />
              <span>New Arrivals Daily</span>
            </div>
          </div>

          <div className="flex items-center gap-4 2xl:gap-6">
            <a
              href="tel:+18001234567"
              className="flex items-center gap-2 transition hover:text-green-700 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-green-600 focus-visible:ring-offset-2"
            >
              <FiPhone aria-hidden="true" />
              <span>+1 (800) 123-4567</span>
            </a>

            <div className="flex items-center gap-2">
              <FiMail aria-hidden="true" />
              <span>support@freshcart.com</span>
            </div>

            <div className="mx-1 h-6 border-l border-gray-200 2xl:mx-2" />

            {/* Authentication */}
            {status !== "loading" && (
              session ? (
                <>
                  <div className="flex items-center gap-2">
                    <FiUser aria-hidden="true" />
                    <span>{session.user?.name || session.user?.email}</span>
                  </div>

                  <button
                    type="button"
                    onClick={() => signOut({ redirectTo: "/login" })}
                    className="flex items-center gap-2 transition hover:text-green-700 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-green-600 focus-visible:ring-offset-2"
                  >
                    <FiLogOut aria-hidden="true" />
                    Sign Out
                  </button>
                </>
              ) : (
                <>
                  <Link
                    href="/login"
                    className="flex items-center gap-2 transition hover:text-green-700 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-green-600 focus-visible:ring-offset-2"
                  >
                    <FiUser aria-hidden="true" />
                    Sign In
                  </Link>

                  <Link
                    href="/register"
                    className="flex items-center gap-2 transition hover:text-green-700 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-green-600 focus-visible:ring-offset-2"
                  >
                    <FiUser aria-hidden="true" />
                    Sign Up
                  </Link>
                </>
              )
            )}
          </div>

        </div>
      </div>

      <header className="sticky top-0 z-50 w-full border-b border-gray-100 bg-white">
      {/* Main Navbar */}
      <nav className="mx-auto flex h-16 w-full max-w-[1600px] items-center justify-between gap-3 px-4 xl:h-[76px] xl:gap-4 2xl:h-[88px] 2xl:gap-6">

        {/* Logo */}
        <Link
          href="/"
          className="flex shrink-0 items-center gap-2 rounded-sm focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-green-600 focus-visible:ring-offset-2"
        >
          <GiShoppingCart className="text-2xl text-green-600 xl:text-[30px] 2xl:text-[36px]" aria-hidden="true" />

          <span className="text-[21px] font-bold leading-6 tracking-tight text-gray-800 xl:text-[29px] xl:leading-8 2xl:text-[36px] 2xl:leading-10">
            FreshCart
          </span>
        </Link>

        {/* Desktop Search */}
        <form action="/products" className="relative hidden min-w-0 flex-1 xl:ml-2 xl:flex xl:max-w-[340px] 2xl:ml-3 2xl:max-w-[500px]">
          <input
            type="search"
            name="keyword"
            aria-label="Search products"
            placeholder="Search for products, brands and more..."
            className="h-12 w-full rounded-full border border-gray-200 bg-white px-5 pr-12 text-sm text-gray-800 outline-none transition placeholder:text-gray-400 focus:border-green-500 focus:ring-2 focus:ring-green-100 2xl:h-14 2xl:px-6 2xl:pr-16 2xl:text-base"
          />

          <button
            type="submit"
            aria-label="Search"
            className="absolute right-1 top-1 flex size-10 items-center justify-center rounded-full bg-green-600 text-white transition hover:bg-green-700 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-green-600 focus-visible:ring-offset-2 2xl:right-1.5 2xl:top-1.5 2xl:size-11"
          >
            <FiSearch size={20} aria-hidden="true" />
          </button>
        </form>

        {/* Desktop Links */}
        <div className="hidden shrink-0 items-center gap-4 text-base font-medium xl:flex 2xl:gap-6 2xl:text-xl">

          <Link
            href="/"
            aria-current={isActive("/") ? "page" : undefined}
            className={`whitespace-nowrap transition hover:text-green-700 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-green-600 focus-visible:ring-offset-2 ${
              isActive("/") ? "text-green-700" : "text-gray-800"
            }`}
          >
            Home
          </Link>

          <Link
            href="/products"
            aria-current={isActive("/products") ? "page" : undefined}
            className={`whitespace-nowrap transition hover:text-green-700 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-green-600 focus-visible:ring-offset-2 ${
              isActive("/products") ? "text-green-700" : "text-gray-800"
            }`}
          >
            Shop
          </Link>

          <div
            className="relative"
            onMouseEnter={openDesktopCategories}
            onMouseLeave={() => setIsDesktopCategoriesOpen(false)}
          >
            <button
              type="button"
              onClick={toggleDesktopCategories}
              onFocus={loadCategories}
              aria-expanded={isDesktopCategoriesOpen}
              aria-haspopup="true"
              className={`flex items-center gap-0.5 whitespace-nowrap rounded-sm py-2 font-medium transition-colors hover:text-green-700 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-green-600 focus-visible:ring-offset-2 ${
                isActive("/categories") ? "text-green-700" : "text-gray-700"
              }`}
            >
              Categories
              <FiChevronDown
                size={16}
                className={`transition-transform duration-300 ${
                  isDesktopCategoriesOpen ? "rotate-180" : ""
                }`}
              />
            </button>

            {isDesktopCategoriesOpen && (
              <div
                className="absolute left-0 top-full z-50 pt-1"
              >
                <div
                  aria-label="Categories"
                  className="max-h-[238px] min-w-[200px] overflow-y-auto rounded-[12px] border border-gray-100 bg-white py-2 shadow-xl"
                  style={{ scrollbarWidth: "none" }}
                >
                  <Link
                    href="/categories"
                    onClick={closeMenu}
                    aria-current={pathname === "/categories" ? "page" : undefined}
                    className="block px-4 py-2.5 text-gray-600 transition-colors hover:bg-green-50 hover:text-green-700 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-green-600"
                  >
                    All Categories
                  </Link>
                  {renderCategoryOptions(false)}
                </div>
              </div>
            )}
          </div>

          <Link
            href="/brands"
            aria-current={isActive("/brands") ? "page" : undefined}
            className={`whitespace-nowrap transition hover:text-green-700 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-green-600 focus-visible:ring-offset-2 ${
              isActive("/brands") ? "text-green-700" : "text-gray-800"
            }`}
          >
            Brands
          </Link>

        </div>

        {/* Support */}
        <Link
          href="/contact"
          className="hidden shrink-0 items-center gap-3 border-r border-gray-200 pr-3 transition hover:text-green-700 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-green-600 focus-visible:ring-offset-2 xl:flex 2xl:gap-4 2xl:pr-5"
        >
          <div className="flex size-10 items-center justify-center rounded-full bg-green-50 2xl:size-12">
            <FiHeadphones className="text-[20px] text-green-600 2xl:text-2xl" aria-hidden="true" />
          </div>

          <div className="text-sm leading-5 2xl:text-base">
            <p className="text-gray-400">Support</p>
            <p className="font-semibold text-gray-700">24/7 Help</p>
          </div>
        </Link>

        {/* Icons */}
        <div className="hidden shrink-0 items-center gap-2 text-gray-500 xl:flex 2xl:gap-4">

          <Link
            href="/wishlist"
            aria-label="Wishlist"
            aria-current={isActive("/wishlist") ? "page" : undefined}
            className={`relative flex size-11 items-center justify-center rounded-full transition hover:text-green-700 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-green-600 focus-visible:ring-offset-2 ${
              isActive("/wishlist") ? "text-green-700" : ""
            }`}
          >
            <FiHeart size={27} />
            {wishlistCount > 0 && (
              <span className="absolute right-0 top-0 flex size-5 items-center justify-center rounded-full bg-red-500 text-[10px] font-bold text-white">
                {wishlistCount > 99 ? "99+" : wishlistCount}
              </span>
            )}
          </Link>

          <Link
            href="/cart"
            aria-label="Cart"
            aria-current={isActive("/cart") ? "page" : undefined}
            className={`relative flex size-11 items-center justify-center rounded-full transition hover:text-green-700 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-green-600 focus-visible:ring-offset-2 ${
              isActive("/cart") ? "text-green-700" : ""
            }`}
          >
            <FiShoppingCart size={27} />
            {cartCount > 0 && (
              <span className="absolute right-0 top-0 flex size-5 items-center justify-center rounded-full bg-green-600 text-[10px] font-bold text-white">
                {cartCount > 99 ? "99+" : cartCount}
              </span>
            )}
          </Link>

        </div>

        {/* User Icon / Sign In */}
        {status !== "loading" && (
          session ? (
            <Link
              href="/profile"
              aria-label="Profile"
              aria-current={isActive("/profile") ? "page" : undefined}
              className={`hidden size-11 items-center justify-center rounded-full transition hover:text-green-700 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-green-600 focus-visible:ring-offset-2 xl:flex ${
                isActive("/profile") ? "text-green-700" : "text-gray-500"
              }`}
            >
              <FiUser size={27} />
            </Link>
          ) : (
            <Link
              href="/login"
              className="hidden h-10 min-w-[107px] shrink-0 items-center justify-center gap-2 rounded-full bg-green-600 px-4 text-base font-semibold text-white transition hover:bg-green-700 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-green-600 focus-visible:ring-offset-2 xl:flex"
            >
              <FiUser size={18} />
              Sign In
            </Link>
          )
        )}

        <div className="flex items-center gap-1 xl:hidden">
          <Link
            href="/wishlist"
            aria-label="Wishlist"
            aria-current={isActive("/wishlist") ? "page" : undefined}
            className={`relative flex size-11 items-center justify-center rounded-full text-gray-500 transition hover:text-green-700 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-green-600 focus-visible:ring-offset-2 ${
              isActive("/wishlist") ? "text-green-700" : ""
            }`}
          >
            <FiHeart size={27} />
            {wishlistCount > 0 && (
              <span className="absolute right-0 top-0 flex size-5 items-center justify-center rounded-full bg-red-500 text-[10px] font-bold text-white">
                {wishlistCount > 99 ? "99+" : wishlistCount}
              </span>
            )}
          </Link>

          <Link
            href="/cart"
            aria-label="Cart"
            aria-current={isActive("/cart") ? "page" : undefined}
            className={`relative flex size-11 items-center justify-center rounded-full text-gray-500 transition hover:text-green-700 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-green-600 focus-visible:ring-offset-2 ${
              isActive("/cart") ? "text-green-700" : ""
            }`}
          >
            <FiShoppingCart size={27} />
            {cartCount > 0 && (
              <span className="absolute right-0 top-0 flex size-5 items-center justify-center rounded-full bg-green-600 text-[10px] font-bold text-white">
                {cartCount > 99 ? "99+" : cartCount}
              </span>
            )}
          </Link>

          <button
            onClick={() => setIsOpen(true)}
            className="flex size-10 items-center justify-center rounded-full bg-green-600 text-xl text-white transition hover:bg-green-700 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-green-600 focus-visible:ring-offset-2"
            aria-label="Open menu"
            aria-expanded={isOpen}
            aria-controls="mobile-menu"
          >
            <FiMenu />
          </button>
        </div>

      </nav>

      {/* Mobile Menu */}
      <div
        className={`fixed inset-0 z-50 overflow-hidden xl:hidden ${
          isOpen ? "" : "pointer-events-none"
        }`}
      >
        {isOpen && (
          <div
            onClick={closeMenu}
            className="absolute inset-0 bg-black/50"
          />
        )}
        <div
          id="mobile-menu"
          aria-hidden={!isOpen}
          inert={!isOpen}
          className={`absolute right-0 top-0 z-10 h-full w-[85%] max-w-[380px] overflow-y-auto bg-white shadow-2xl transition-transform duration-300 ${
            isOpen ? "translate-x-0" : "translate-x-full"
          }`}
        >

        {/* Drawer Header */}
        <div className="flex items-center justify-between px-5 py-4 border-b">

          <Link
            href="/"
            onClick={closeMenu}
            className="flex items-center gap-2 rounded-sm focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-green-600"
          >
            <GiShoppingCart className="text-3xl text-green-600" aria-hidden="true" />

            <span className="text-2xl font-bold text-gray-800">
              FreshCart
            </span>
          </Link>

          <button
            type="button"
            onClick={closeMenu}
            className="flex size-10 items-center justify-center rounded-full bg-gray-100 transition hover:bg-gray-200 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-green-600"
            aria-label="Close menu"
          >
            <FiX size={22} />
          </button>

        </div>

        {/* Mobile Search */}
        <form action="/products" className="p-5 border-b border-gray-100">
          <div className="relative">
            <input
              type="search"
              name="keyword"
              aria-label="Search products"
              placeholder="Search for products, brands and more..."
              className="h-12 w-full rounded-xl border border-gray-200 bg-gray-50 px-4 pr-14 outline-none transition placeholder:text-gray-400 focus:border-green-500 focus:ring-2 focus:ring-green-100"
            />

            <button
              type="submit"
              aria-label="Search"
              className="absolute right-1 top-1 flex size-10 items-center justify-center rounded-lg bg-green-600 text-white transition hover:bg-green-700 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-green-600 focus-visible:ring-offset-2"
            >
              <FiSearch size={20} aria-hidden="true" />
            </button>
          </div>
        </form>

        {/* Navigation Links */}
        <div className="px-5 py-5 space-y-1">

          {[
            { name: "Home", href: "/" },
            { name: "Shop", href: "/products" },
          ].map((item) => (
            <Link
              key={item.name}
              href={item.href}
              onClick={closeMenu}
              aria-current={isActive(item.href) ? "page" : undefined}
              className={`block border-b border-gray-100 py-4 text-lg transition focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-green-600 ${
                isActive(item.href)
                  ? "font-semibold text-green-700"
                  : "text-gray-700 hover:text-green-700"
              }`}
            >
              {item.name}
            </Link>
          ))}

          <div className="border-b border-gray-100">
            <button
              type="button"
              onClick={() => {
                const nextOpen = !isMobileCategoriesOpen;
                setIsMobileCategoriesOpen(nextOpen);
                if (nextOpen) {
                  loadCategories();
                }
              }}
              aria-expanded={isMobileCategoriesOpen}
              aria-controls="mobile-categories"
              className={`flex w-full items-center justify-between rounded-sm py-4 text-left text-lg transition hover:text-green-700 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-green-600 ${
                isActive("/categories")
                  ? "font-semibold text-green-700"
                  : "text-gray-700"
              }`}
            >
              Categories
              <FiChevronDown
                className={`transition-transform ${
                  isMobileCategoriesOpen ? "rotate-180" : ""
                }`}
              />
            </button>

            {isMobileCategoriesOpen && (
              <div
                id="mobile-categories"
                aria-label="Categories"
                className="space-y-1 pb-3"
              >
                <Link
                  href="/categories"
                  onClick={closeMenu}
                  aria-current={pathname === "/categories" ? "page" : undefined}
                  className="block rounded-lg px-3 py-2 text-sm font-semibold text-gray-800 transition hover:bg-green-50 hover:text-green-700 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-green-600"
                >
                  All Categories
                </Link>
                <div className="max-h-[45vh] overflow-y-auto">
                  {renderCategoryOptions(true)}
                </div>
              </div>
            )}
          </div>

          <Link
            href="/brands"
            onClick={closeMenu}
            aria-current={isActive("/brands") ? "page" : undefined}
            className={`block border-b border-gray-100 py-4 text-lg transition hover:text-green-700 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-green-600 ${
              isActive("/brands")
                ? "font-semibold text-green-700"
                : "text-gray-700"
            }`}
          >
            Brands
          </Link>

        </div>

        {/* Wishlist & Cart */}
        <div className="mx-5 py-4 border-y border-gray-200 space-y-2">

          <Link
            href="/wishlist"
            onClick={closeMenu}
            aria-current={isActive("/wishlist") ? "page" : undefined}
            className="flex items-center gap-4 rounded-sm py-3 text-gray-700 transition hover:text-green-700 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-green-600"
          >
            <FiHeart className="text-red-500 text-xl" />
            Wishlist
            {wishlistCount > 0 && (
              <span className="ml-auto rounded-full bg-red-50 px-2 py-0.5 text-xs font-bold text-red-600">
                {wishlistCount}
              </span>
            )}
          </Link>

          <Link
            href="/cart"
            onClick={closeMenu}
            aria-current={isActive("/cart") ? "page" : undefined}
            className="flex items-center gap-4 rounded-sm py-3 text-gray-700 transition hover:text-green-700 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-green-600"
          >
            <FiShoppingCart className="text-green-600 text-xl" />
            Cart
            {cartCount > 0 && (
              <span className="ml-auto rounded-full bg-green-50 px-2 py-0.5 text-xs font-bold text-green-700">
                {cartCount}
              </span>
            )}
          </Link>

        </div>

        {/* Mobile Authentication */}
        <div className="px-5 py-5">

          {status !== "loading" && (
            session ? (
              <div className="space-y-4">

                <div className="flex items-center gap-3 text-gray-700">
                  <FiUser className="text-green-600 text-xl" />
                  <span className="font-semibold">
                    {session.user?.name || session.user?.email}
                  </span>
                </div>

                <button
                  type="button"
                  onClick={() => {
                    closeMenu();
                    signOut({ redirectTo: "/login" });
                  }}
                  className="flex w-full items-center justify-center gap-2 rounded-xl bg-red-500 py-3 font-semibold text-white transition hover:bg-red-600 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-red-600 focus-visible:ring-offset-2"
                >
                  <FiLogOut />
                  Sign Out
                </button>

              </div>
            ) : (
              <div className="grid grid-cols-2 gap-3">

                <Link
                  href="/login"
                  onClick={closeMenu}
                  className="rounded-xl bg-green-600 py-3 text-center font-semibold text-white transition hover:bg-green-700 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-green-600 focus-visible:ring-offset-2"
                >
                  Sign In
                </Link>

                <Link
                  href="/register"
                  onClick={closeMenu}
                  className="rounded-xl border border-green-600 py-3 text-center font-semibold text-green-700 transition hover:bg-green-50 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-green-600 focus-visible:ring-offset-2"
                >
                  Sign Up
                </Link>

              </div>
            )
          )}

        </div>

        {/* Support */}
        <div className="mx-5 mb-5 p-4 rounded-xl bg-gray-50 flex items-center gap-4">

          <div className="w-12 h-12 rounded-full bg-green-100 flex items-center justify-center">
            <FiHeadphones className="text-green-600 text-2xl" />
          </div>

          <div>
            <p className="font-semibold text-gray-700">Need Help?</p>

            <Link
              href="/contact"
              onClick={closeMenu}
              className="rounded-sm text-sm text-green-700 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-green-600"
            >
              Contact Support
            </Link>
          </div>

        </div>

      </div>
      </div>

      </header>
    </>
  );
}
