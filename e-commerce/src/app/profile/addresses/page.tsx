import Link from "next/link";
import { getAddresses } from "@/api/services/account.service";
import AddressesPanel from "../AddressesPanel";

export default async function AddressesPage() {
  const result = await getAddresses();

  if (result.status !== "success") {
    return (
      <section className="rounded-2xl border border-gray-100 bg-white p-6 shadow-sm sm:p-8">
        <h1 className="text-xl font-semibold text-gray-900">My Addresses</h1>
        <p
          role={result.status === "error" ? "alert" : "status"}
          className="mt-3 text-sm leading-6 text-gray-600"
        >
          {result.status === "error"
            ? result.message
            : "Your session has expired. Sign in again to manage saved addresses."}
        </p>
        {result.status === "unauthenticated" && (
          <Link
            href="/login?callbackUrl=%2Fprofile%2Faddresses"
            className="mt-5 inline-flex rounded-xl bg-green-600 px-5 py-3 text-sm font-semibold text-white transition hover:bg-green-700"
          >
            Sign in
          </Link>
        )}
      </section>
    );
  }

  return <AddressesPanel addresses={result.data} />;
}
