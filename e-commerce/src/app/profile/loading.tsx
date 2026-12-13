export default function ProfileLoading() {
  return (
    <div aria-label="Loading account page" className="animate-pulse space-y-5">
      <div className="h-8 w-40 rounded bg-gray-200" />
      <section className="space-y-5 rounded-2xl border border-gray-100 bg-white p-5 shadow-sm sm:p-7">
        <div className="h-6 w-48 rounded bg-gray-200" />
        <div className="h-4 w-64 max-w-full rounded bg-gray-100" />
        <div className="grid gap-5 sm:grid-cols-2">
          <div className="h-16 rounded-xl bg-gray-100" />
          <div className="h-16 rounded-xl bg-gray-100" />
          <div className="h-16 rounded-xl bg-gray-100 sm:col-span-2" />
        </div>
      </section>
      <section className="h-48 rounded-2xl border border-gray-100 bg-white shadow-sm" />
    </div>
  );
}
