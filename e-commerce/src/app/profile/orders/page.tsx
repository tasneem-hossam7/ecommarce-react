import Link from "next/link";
import { ArrowRight, PackageOpen } from "lucide-react";
import { getOrders, type UserOrder } from "@/api/services/account.service";

function isRecord(value: unknown): value is UserOrder {
  return value !== null && typeof value === "object" && !Array.isArray(value);
}

function firstString(order: UserOrder, fields: string[]) {
  for (const field of fields) {
    if (typeof order[field] === "string") return order[field];
  }
  return undefined;
}

function firstNumber(order: UserOrder, fields: string[]) {
  for (const field of fields) {
    if (typeof order[field] === "number") return order[field];
  }
  return undefined;
}

function getOrderItems(order: UserOrder): UserOrder[] {
  for (const field of ["cartItems", "orderItems", "items", "products"]) {
    const items = order[field];
    if (Array.isArray(items)) return items.filter(isRecord);
  }
  return [];
}

function getItemProduct(item: UserOrder): UserOrder | undefined {
  for (const field of ["product", "productId"]) {
    if (isRecord(item[field])) return item[field];
  }
  return undefined;
}

function getOrderStatus(order: UserOrder): string {
  const explicitStatus = firstString(order, ["status", "orderStatus"]);
  if (explicitStatus) {
    return explicitStatus
      .replace(/[_-]+/g, " ")
      .replace(/\b\w/g, (letter) => letter.toUpperCase());
  }
  if (order.isDelivered === true) return "Delivered";
  if (order.isDelivered === false) return "Processing";
  if (order.isPaid === true) return "Paid";
  if (order.isPaid === false) return "Payment pending";
  return "Order placed";
}

function getStatusStyle(status: string) {
  const normalized = status.toLowerCase();
  if (normalized.includes("deliver") || normalized.includes("complete")) {
    return "bg-green-50 text-green-700";
  }
  if (normalized.includes("cancel") || normalized.includes("fail")) {
    return "bg-red-50 text-red-700";
  }
  if (normalized.includes("paid")) return "bg-green-50 text-green-700";
  return "bg-amber-50 text-amber-700";
}

function OrderDetails({ order }: { order: UserOrder }) {
  const items = getOrderItems(order);
  const address = isRecord(order.shippingAddress)
    ? order.shippingAddress
    : undefined;

  return (
    <details className="mt-4 border-t border-gray-100 pt-4">
      <summary className="w-fit cursor-pointer list-none rounded-lg border border-gray-200 px-3 py-2 text-sm font-semibold text-gray-700 transition hover:border-green-200 hover:text-green-700 [&::-webkit-details-marker]:hidden">
        View Details
      </summary>
      <div className="mt-4 grid gap-5 sm:grid-cols-2">
        <div>
          <h3 className="mb-2 text-sm font-semibold text-gray-900">
            Items in this order
          </h3>
          {items.length > 0 ? (
            <ul className="space-y-3">
              {items.map((item, index) => {
                const product = getItemProduct(item);
                const title =
                  firstString(item, ["title", "name"]) ??
                  (product ? firstString(product, ["title", "name"]) : undefined) ??
                  "Product";
                const quantity = firstNumber(item, ["count", "quantity", "qty"]);
                const price =
                  firstNumber(item, ["price", "priceAfterDiscount"]) ??
                  (product ? firstNumber(product, ["price"]) : undefined);

                return (
                  <li
                    key={firstString(item, ["_id", "id"]) ?? `${title}-${index}`}
                    className="flex items-center justify-between gap-3 text-sm"
                  >
                    <span className="min-w-0 text-gray-600">
                      <span className="block truncate font-medium text-gray-800">
                        {title}
                      </span>
                      {quantity !== undefined && (
                        <span className="text-xs text-gray-500">
                          Quantity: {quantity}
                        </span>
                      )}
                    </span>
                    {price !== undefined && (
                      <span className="shrink-0 font-medium text-gray-800">
                        {price.toLocaleString()} EGP
                      </span>
                    )}
                  </li>
                );
              })}
            </ul>
          ) : (
            <p className="text-sm text-gray-500">
              Item details are not available for this order.
            </p>
          )}
        </div>

        {address && (
          <div>
            <h3 className="mb-2 text-sm font-semibold text-gray-900">
              Delivery address
            </h3>
            <p className="text-sm leading-6 text-gray-600">
              {firstString(address, ["name"])}
              {firstString(address, ["details"]) && (
                <>
                  <br />
                  {firstString(address, ["details"])}
                </>
              )}
              {firstString(address, ["city"]) && (
                <>
                  <br />
                  {firstString(address, ["city"])}
                </>
              )}
              {firstString(address, ["phone"]) && (
                <>
                  <br />
                  {firstString(address, ["phone"])}
                </>
              )}
            </p>
          </div>
        )}
      </div>
    </details>
  );
}

export default async function OrdersPage() {
  const result = await getOrders();

  if (result.status !== "success") {
    return (
      <section className="flex min-h-80 flex-col items-center justify-center rounded-2xl border border-gray-100 bg-white px-5 py-10 text-center shadow-sm">
        <h1 className="text-xl font-semibold text-gray-900">My Orders</h1>
        <p
          role={result.status === "error" ? "alert" : "status"}
          className="mt-3 max-w-md text-sm leading-6 text-gray-500"
        >
          {result.status === "error"
            ? result.message
            : "Your session has expired. Sign in again to view your orders."}
        </p>
        {result.status === "unauthenticated" && (
          <Link
            href="/login?callbackUrl=%2Fprofile%2Forders"
            className="mt-5 rounded-xl bg-green-600 px-5 py-3 text-sm font-semibold text-white transition hover:bg-green-700"
          >
            Sign in
          </Link>
        )}
      </section>
    );
  }

  if (result.data.length === 0) {
    return (
      <section className="flex min-h-80 flex-col items-center justify-center rounded-2xl border border-gray-100 bg-white px-5 py-10 text-center shadow-sm">
        <span className="mb-5 flex size-16 items-center justify-center rounded-2xl bg-green-50 text-green-700">
          <PackageOpen className="size-7" aria-hidden="true" />
        </span>
        <h1 className="text-xl font-semibold text-gray-900">No orders yet</h1>
        <p className="mt-2 max-w-sm text-sm leading-6 text-gray-500">
          Orders you place will appear here.
        </p>
        <Link
          href="/products"
          className="mt-6 inline-flex min-h-11 items-center gap-2 rounded-xl bg-green-600 px-5 py-2.5 text-sm font-semibold text-white transition hover:bg-green-700"
        >
          Start Shopping <ArrowRight className="size-4" aria-hidden="true" />
        </Link>
      </section>
    );
  }

  return (
    <section>
      <header className="mb-5">
        <h1 className="text-xl font-semibold text-gray-900">My Orders</h1>
        <p className="mt-1 text-sm text-gray-500">
          {result.data.length} {result.data.length === 1 ? "order" : "orders"}
        </p>
      </header>
      <ul className="space-y-4">
        {result.data.map((order, index) => {
          const id = firstString(order, ["_id", "id"]);
          const date = firstString(order, ["createdAt", "date"]);
          const total = firstNumber(order, ["totalOrderPrice", "totalPrice"]);
          const dateValue = date ? new Date(date) : undefined;
          const formattedDate =
            dateValue && !Number.isNaN(dateValue.valueOf())
              ? dateValue.toLocaleDateString()
              : undefined;
          const status = getOrderStatus(order);

          return (
            <li
              key={id ?? `order-${index}`}
              className="rounded-2xl border border-gray-100 bg-white p-5 shadow-sm sm:p-6"
            >
              <div className="flex flex-wrap items-start justify-between gap-4">
                <div>
                  <h2 className="font-semibold text-gray-900">
                    {id ? `Order #${id}` : `Order ${index + 1}`}
                  </h2>
                  {formattedDate && (
                    <p className="mt-1 text-sm text-gray-500">
                      Placed on {formattedDate}
                    </p>
                  )}
                </div>
                <div className="text-left sm:text-right">
                  {total !== undefined && (
                    <p className="font-semibold text-gray-900">
                      {total.toLocaleString()} EGP
                    </p>
                  )}
                  <span
                    className={`mt-2 inline-flex rounded-full px-2.5 py-1 text-xs font-medium ${getStatusStyle(status)}`}
                  >
                    {status}
                  </span>
                </div>
              </div>
              <OrderDetails order={order} />
            </li>
          );
        })}
      </ul>
    </section>
  );
}
