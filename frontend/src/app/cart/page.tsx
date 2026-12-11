'use client';

import React from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { ArrowRight, ShoppingBag, Trash2 } from 'lucide-react';
import { useCart } from '@/context/CartContext';
import { formatINR } from '@/lib/format';

export default function CartPage() {
  const router = useRouter();
  const { items, removeItem, clearCart, totalAmount, totalMrp } = useCart();
  const savings = Math.max(0, totalMrp - totalAmount);

  return (
    <div className="min-h-screen bg-slate-50 py-10">
      <div className="w-full px-4 sm:px-8 lg:px-12">
        <div className="flex items-center justify-between mb-8">
          <div>
            <h1 className="text-3xl font-bold text-slate-900">Your Lecture Cart</h1>
            <p className="text-sm text-slate-600 mt-1">
              Review selected courses before proceeding to Razorpay checkout.
            </p>
          </div>
          {items.length > 0 && (
            <button
              type="button"
              onClick={clearCart}
              className="text-xs font-semibold text-rose-600 hover:underline"
            >
              Clear Cart
            </button>
          )}
        </div>

        {items.length === 0 ? (
          <div className="bg-white rounded-3xl border border-slate-200 p-14 text-center shadow-card">
            <ShoppingBag className="w-12 h-12 text-slate-300 mx-auto mb-4" />
            <h2 className="text-xl font-semibold text-slate-900">Your cart is empty</h2>
            <p className="text-sm text-slate-500 mt-1 mb-6">
              Explore CA, CS, CMA &amp; CFA courses from India&apos;s top faculty.
            </p>
            <Link
              href="/courses"
              className="inline-flex items-center gap-2 px-6 py-3 rounded-xl bg-royal-700 text-white font-semibold text-sm hover:bg-royal-800"
            >
              Browse Courses <ArrowRight className="w-4 h-4" />
            </Link>
          </div>
        ) : (
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
            <div className="lg:col-span-8 space-y-4">
              {items.map((item) => (
                <div
                  key={item.id}
                  className="bg-white rounded-2xl border border-slate-200 p-4 sm:p-5 flex flex-col sm:flex-row gap-4 items-start sm:items-center shadow-sm"
                >
                  <img
                    src={item.thumbnailUrl}
                    alt={item.title}
                    className="w-full sm:w-36 aspect-[16/9] rounded-xl object-cover shrink-0 bg-navy-900"
                  />
                  <div className="flex-1 min-w-0">
                    <span className="inline-block px-2 py-0.5 rounded bg-royal-50 text-royal-700 text-[11px] font-semibold mb-1">
                      {item.category.code} • {item.level}
                    </span>
                    <Link
                      href={`/lectures/${item.slug}`}
                      className="block font-semibold text-slate-900 hover:text-royal-700 truncate"
                    >
                      {item.title}
                    </Link>
                    <p className="text-xs text-slate-500 mt-0.5">
                      By {item.faculty.name} • {item.durationHours} hrs • {item.validityMonths} months validity
                    </p>
                  </div>
                  <div className="flex sm:flex-col items-center sm:items-end justify-between w-full sm:w-auto gap-2 pt-2 sm:pt-0 border-t sm:border-t-0 border-slate-100">
                    <div className="text-right">
                      <div className="text-lg font-bold text-slate-900">{formatINR(item.price)}</div>
                      {item.mrp > item.price && (
                        <div className="text-xs text-slate-400 line-through">{formatINR(item.mrp)}</div>
                      )}
                    </div>
                    <button
                      type="button"
                      onClick={() => removeItem(item.id)}
                      className="p-2 rounded-lg text-slate-400 hover:text-rose-600 hover:bg-rose-50 transition-colors"
                      title="Remove from cart"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>
                </div>
              ))}
            </div>

            <aside className="lg:col-span-4 bg-white rounded-3xl border border-slate-200 p-6 shadow-card space-y-5">
              <h2 className="text-lg font-bold text-slate-900 border-b border-slate-100 pb-3">
                Order Summary
              </h2>
              <div className="space-y-2.5 text-sm">
                <div className="flex justify-between text-slate-600">
                  <span>Lectures ({items.length})</span>
                  <span>{formatINR(totalMrp)}</span>
                </div>
                <div className="flex justify-between text-emerald-700 font-medium">
                  <span>Marketplace Discount</span>
                  <span>- {formatINR(savings)}</span>
                </div>
                <div className="pt-3 border-t border-slate-100 flex justify-between text-lg font-bold text-slate-900">
                  <span>Total Payable</span>
                  <span>{formatINR(totalAmount)}</span>
                </div>
              </div>

              <button
                type="button"
                onClick={() => router.push('/checkout')}
                className="w-full py-3.5 px-5 rounded-xl bg-royal-700 hover:bg-royal-800 text-white font-semibold text-sm flex items-center justify-center gap-2 shadow-sm transition-colors"
              >
                Proceed to Checkout
                <ArrowRight className="w-4 h-4" />
              </button>
            </aside>
          </div>
        )}
      </div>
    </div>
  );
}
