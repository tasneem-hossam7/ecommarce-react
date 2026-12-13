"use client";

import { useState } from "react";
import toast from "react-hot-toast";
import { useRouter } from "next/navigation";
import { Trash2 } from "lucide-react";
import { removeWishlistProduct } from "./actions";

export default function WishlistRemoveButton({
  productId,
  onRemoved,
}: {
  productId: string;
  onRemoved: (productId: string) => void;
}) {
  const router = useRouter();
  const [pending, setPending] = useState(false);

  async function remove() {
    setPending(true);
    try {
      const result = await removeWishlistProduct(productId);
      if (result.success) {
        onRemoved(productId);
        toast.success(result.message);
        router.refresh();
      } else {
        toast.error(result.message);
      }
    } catch {
      toast.error("The wishlist service is unavailable. Please try again.");
    } finally {
      setPending(false);
    }
  }

  return (
    <button
      type="button"
      onClick={() => void remove()}
      disabled={pending}
      aria-label="Remove product from wishlist"
      title="Remove from wishlist"
      className="flex size-12 shrink-0 items-center justify-center rounded-lg border border-gray-200 text-gray-400 transition hover:border-red-200 hover:text-red-600 disabled:cursor-not-allowed disabled:opacity-60"
    >
      <Trash2 className="size-4" aria-hidden="true" />
    </button>
  );
}
