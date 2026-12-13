"use client";

import { FormEvent, useState, useTransition } from "react";
import Link from "next/link";
import toast from "react-hot-toast";
import { FaStar } from "react-icons/fa";
import type { ProductReview } from "@/api/services/reviews.service";
import {
  createProductReview,
  deleteProductReview,
  updateProductReview,
} from "./actions";

export default function ProductReviews({
  productId,
  reviews,
  currentUserId,
  averageRating,
  totalReviews,
  unavailable,
}: {
  productId: string;
  reviews: ProductReview[];
  currentUserId?: string;
  averageRating: number;
  totalReviews: number;
  unavailable: boolean;
}) {
  const [pending, startTransition] = useTransition();
  const [rating, setRating] = useState(5);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [editingText, setEditingText] = useState("");
  const [isFormOpen, setIsFormOpen] = useState(false);

  const distribution = [5, 4, 3, 2, 1].map((stars) => {
    const count = reviews.filter((item) => item.rating === stars).length;
    return {
      stars,
      percent: reviews.length ? Math.round((count / reviews.length) * 100) : 0,
    };
  });

  function submitReview(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const form = event.currentTarget;
    const review = String(new FormData(form).get("review") ?? "").trim();
    if (!review) {
      toast.error("Write a review before submitting.");
      return;
    }

    startTransition(async () => {
      const result = await createProductReview(productId, review, rating);
      if (result.success) {
        toast.success(result.message);
        form.reset();
        setRating(5);
        setIsFormOpen(false);
        window.location.reload();
      } else {
        toast.error(result.message);
      }
    });
  }

  function saveEdit(reviewId: string) {
    const review = editingText.trim();
    if (!review) {
      toast.error("Review text cannot be empty.");
      return;
    }
    startTransition(async () => {
      const result = await updateProductReview(reviewId, review, rating);
      if (result.success) {
        toast.success(result.message);
        setEditingId(null);
        window.location.reload();
      } else {
        toast.error(result.message);
      }
    });
  }

  function removeReview(reviewId: string) {
    if (!window.confirm("Delete this review?")) return;
    startTransition(async () => {
      const result = await deleteProductReview(reviewId);
      if (result.success) {
        toast.success(result.message);
        window.location.reload();
      } else {
        toast.error(result.message);
      }
    });
  }

  return (
    <div>
      {unavailable && (
        <p
          role="alert"
          className="mb-5 rounded-lg border border-amber-100 bg-amber-50 px-4 py-3 text-sm text-amber-800"
        >
          Reviews are temporarily unavailable. Please try again later.
        </p>
      )}

      <div className="grid gap-6 border-b border-gray-200 pb-7 md:grid-cols-[200px_minmax(0,1fr)] md:gap-8">
        <div className="flex flex-col items-center justify-center text-center">
          <p className="text-5xl font-bold leading-none text-slate-900">
            {averageRating.toFixed(1)}
          </p>
          <div
            className="mt-3 flex gap-1 text-xl"
            aria-label={`${averageRating.toFixed(1)} out of 5 stars`}
          >
            {[1, 2, 3, 4, 5].map((value) => (
              <FaStar
                key={value}
                className={
                  value <= Math.round(averageRating)
                    ? "text-amber-400"
                    : "text-gray-200"
                }
                aria-hidden="true"
              />
            ))}
          </div>
          <p className="mt-3 text-sm text-gray-500">
            Based on {totalReviews} {totalReviews === 1 ? "review" : "reviews"}
          </p>
        </div>

        <div className="space-y-3">
          {distribution.map(({ stars, percent }) => (
            <div
              key={stars}
              className="grid grid-cols-[48px_minmax(0,1fr)_42px] items-center gap-3 text-sm text-gray-500"
            >
              <span>{stars} star</span>
              <div
                role="progressbar"
                aria-label={`${stars}-star reviews`}
                aria-valuemin={0}
                aria-valuemax={100}
                aria-valuenow={percent}
                className="h-2.5 overflow-hidden rounded-full bg-gray-200"
              >
                <span
                  className="block h-full rounded-full bg-amber-400 transition-[width]"
                  style={{ width: `${percent}%` }}
                />
              </div>
              <span className="text-right">{percent}%</span>
            </div>
          ))}
        </div>
      </div>

      {currentUserId && reviews.length > 0 && (
        <div className="mt-5">
          <button
            type="button"
            aria-expanded={isFormOpen}
            onClick={() => setIsFormOpen((open) => !open)}
            className="font-medium text-green-700 transition hover:text-green-800 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-green-600"
          >
            {isFormOpen ? "Cancel review" : "Write a Review"}
          </button>
        </div>
      )}

      {isFormOpen && currentUserId && (
        <form
          onSubmit={submitReview}
          className="mt-5 rounded-xl bg-gray-50 p-4 sm:p-5"
        >
          <div className="flex items-center gap-2">
            <span className="text-sm font-medium text-gray-700">Rating</span>
            <div className="flex gap-1" aria-label="Choose rating">
              {[1, 2, 3, 4, 5].map((value) => (
                <button
                  key={value}
                  type="button"
                  onClick={() => setRating(value)}
                  aria-label={`${value} stars`}
                  aria-pressed={rating === value}
                  className={`focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-green-600 ${
                    value <= rating ? "text-amber-400" : "text-gray-300"
                  }`}
                >
                  <FaStar aria-hidden="true" />
                </button>
              ))}
            </div>
          </div>
          <textarea
            name="review"
            required
            minLength={3}
            maxLength={1000}
            rows={4}
            placeholder="Share your experience..."
            className="mt-3 w-full rounded-lg border border-gray-200 bg-white px-3 py-2 text-sm outline-none focus:border-green-600 focus:ring-2 focus:ring-green-100"
          />
          <button
            type="submit"
            disabled={pending}
            className="mt-3 rounded-lg bg-green-700 px-5 py-2.5 text-sm font-semibold text-white transition hover:bg-green-800 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-green-600 focus-visible:ring-offset-2 disabled:opacity-60"
          >
            {pending ? "Submitting..." : "Submit review"}
          </button>
        </form>
      )}

      {reviews.length === 0 ? (
        <div className="flex flex-col items-center py-10 text-center">
          <FaStar className="size-10 text-gray-300" aria-hidden="true" />
          <p className="mt-4 text-sm text-gray-500">
            {unavailable
              ? "Customer reviews could not be loaded."
              : "Customer reviews will be displayed here."}
          </p>
          {!currentUserId && (
            <Link
              href={`/login?callbackUrl=${encodeURIComponent(`/products/${productId}`)}`}
              className="mt-4 font-medium text-green-700 transition hover:text-green-800"
            >
              Sign in to write a review
            </Link>
          )}
          {currentUserId && !isFormOpen && (
            <button
              type="button"
              onClick={() => setIsFormOpen(true)}
              className="mt-4 font-medium text-green-700 transition hover:text-green-800"
            >
              Write a Review
            </button>
          )}
        </div>
      ) : (
        <ul className="mt-2 divide-y divide-gray-100">
          {reviews.map((item) => {
            const owned = !!currentUserId && item.user?._id === currentUserId;
            return (
              <li key={item._id} className="py-5">
                <div className="flex items-start justify-between gap-4">
                  <div>
                    <p className="font-semibold text-gray-900">
                      {item.user?.name ?? "Customer"}
                    </p>
                    <div
                      className="mt-1 flex gap-0.5 text-amber-400"
                      aria-label={`${item.rating} out of 5 stars`}
                    >
                      {[1, 2, 3, 4, 5].map((value) => (
                        <FaStar
                          key={value}
                          className={
                            value <= item.rating ? "" : "text-gray-200"
                          }
                          aria-hidden="true"
                        />
                      ))}
                    </div>
                  </div>
                  {owned && editingId !== item._id && (
                    <div className="flex gap-3 text-sm font-medium">
                      <button
                        type="button"
                        onClick={() => {
                          setEditingId(item._id);
                          setEditingText(item.review);
                          setRating(item.rating);
                        }}
                        className="text-green-700 hover:text-green-800"
                      >
                        Edit
                      </button>
                      <button
                        type="button"
                        onClick={() => removeReview(item._id)}
                        className="text-red-600 hover:text-red-700"
                      >
                        Delete
                      </button>
                    </div>
                  )}
                </div>
                {editingId === item._id ? (
                  <div className="mt-3">
                    <textarea
                      value={editingText}
                      onChange={(event) => setEditingText(event.target.value)}
                      rows={3}
                      className="w-full rounded-lg border border-gray-200 px-3 py-2 text-sm focus:border-green-600 focus:outline-none"
                    />
                    <div className="mt-2 flex gap-2">
                      <button
                        type="button"
                        disabled={pending}
                        onClick={() => saveEdit(item._id)}
                        className="rounded-lg bg-green-700 px-4 py-2 text-sm font-semibold text-white disabled:opacity-60"
                      >
                        Save
                      </button>
                      <button
                        type="button"
                        onClick={() => setEditingId(null)}
                        className="rounded-lg border border-gray-300 px-4 py-2 text-sm"
                      >
                        Cancel
                      </button>
                    </div>
                  </div>
                ) : (
                  <p className="mt-3 text-sm leading-6 text-gray-600">
                    {item.review}
                  </p>
                )}
              </li>
            );
          })}
        </ul>
      )}
    </div>
  );
}
