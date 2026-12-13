export default function WishlistLoading() {
  return (
    <div className="min-w-0 animate-pulse">
      <header className="border-b border-gray-100 bg-white">
        <div className="mx-auto w-full max-w-[1480px] px-4 py-7 sm:px-6 sm:py-8 lg:px-8">
          <div className="mb-5 h-4 w-32 rounded bg-gray-100" />
          <div className="flex items-center gap-4">
            <div className="size-14 rounded-2xl bg-gray-100" />
            <div>
              <div className="h-7 w-40 rounded bg-gray-200" />
              <div className="mt-2 h-4 w-24 rounded bg-gray-100" />
            </div>
          </div>
        </div>
      </header>
      <section
        aria-label="Loading wishlist"
        className="min-w-0 bg-gray-50/80"
      >
        <div className="mx-auto w-full max-w-[1480px] px-4 py-8 sm:px-6 sm:py-10 lg:px-8">
          <div className="overflow-hidden rounded-2xl border border-gray-200 bg-white">
            <div className="hidden h-14 bg-gray-100 lg:block" />
            {Array.from({ length: 3 }, (_, index) => (
              <div
                key={index}
                className="flex min-h-36 items-center gap-4 border-t border-gray-100 p-4 sm:p-5 lg:px-7"
              >
                <div className="size-[76px] shrink-0 rounded-xl bg-gray-100 sm:size-[92px]" />
                <div className="flex-1">
                  <div className="h-4 w-24 rounded bg-gray-100" />
                  <div className="mt-2 h-5 max-w-sm rounded bg-gray-200" />
                </div>
                <div className="hidden h-5 w-20 rounded bg-gray-100 lg:block" />
                <div className="hidden h-7 w-24 rounded-full bg-gray-100 lg:block" />
                <div className="hidden h-12 w-48 rounded-lg bg-gray-100 lg:block" />
              </div>
            ))}
          </div>
        </div>
      </section>
    </div>
  );
}
