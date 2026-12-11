'use client';

import React from 'react';
import Link from 'next/link';
import { Clock, ShoppingCart, Check, Star, ArrowRight } from 'lucide-react';
import { Lecture } from '@/lib/types';
import { discountPercent, formatINR } from '@/lib/format';
import { useCart } from '@/context/CartContext';
import { useToast } from '@/context/ToastContext';

export function LectureCard({ lecture }: { lecture: Lecture }) {
  const { addItem, isInCart } = useCart();
  const { showToast } = useToast();
  const inCart = isInCart(lecture.id);
  const discount = discountPercent(lecture.price, lecture.mrp);

  const handleAdd = (e: React.MouseEvent) => {
    e.preventDefault();
    e.stopPropagation();
    if (!inCart) {
      addItem(lecture);
      showToast(`Added "${lecture.subject}" to your cart`, 'success');
    }
  };

  return (
    <div className="group bg-white rounded-2xl border border-slate-200/90 shadow-card hover:shadow-card-hover hover:-translate-y-1 transition-all duration-300 overflow-hidden flex flex-col">
      {/* Thumbnail */}
      <Link href={`/lectures/${lecture.slug}`} className="relative block aspect-[16/9] overflow-hidden bg-navy-900">
        <img
          src={lecture.thumbnailUrl}
          alt={lecture.title}
          className="w-full h-full object-cover group-hover:scale-[1.03] transition-transform duration-500"
        />
        <div className="absolute top-3 left-3 flex items-center gap-1.5">
          <span className="px-2.5 py-1 rounded-md text-[11px] font-semibold bg-white/95 text-slate-900 shadow-sm">
            {lecture.category.code}
          </span>
          {discount > 0 && (
            <span className="px-2 py-1 rounded-md text-[11px] font-semibold bg-emerald-600 text-white shadow-sm">
              {discount}% OFF
            </span>
          )}
        </div>
      </Link>

      {/* Body */}
      <div className="p-5 flex-1 flex flex-col">
        <div className="flex items-center justify-between gap-2 text-xs text-slate-500 mb-2">
          <span className="font-medium text-royal-700 truncate">{lecture.level}</span>
          <span className="flex items-center gap-1 shrink-0 whitespace-nowrap">
            <Clock className="w-3.5 h-3.5" />
            {lecture.durationHours} hrs
          </span>
        </div>

        <Link
          href={`/lectures/${lecture.slug}`}
          className="font-semibold text-slate-900 text-base leading-snug line-clamp-2 group-hover:text-royal-700 transition-colors mb-2"
        >
          {lecture.title}
        </Link>

        {/* Faculty Link */}
        <Link
          href={`/faculty/${lecture.faculty.slug}`}
          className="flex items-center gap-2 mt-1 mb-4 text-xs text-slate-600 hover:text-royal-700 transition-colors"
        >
          <img
            src={lecture.faculty.photoUrl}
            alt={lecture.faculty.name}
            className="w-6 h-6 rounded-full object-cover border border-slate-200"
          />
          <span className="font-medium truncate">{lecture.faculty.name}</span>
          {lecture.faculty.rating && (
            <span className="ml-auto flex items-center gap-0.5 text-amber-600 font-medium shrink-0">
              <Star className="w-3 h-3 fill-amber-400 text-amber-400" />
              {lecture.faculty.rating.toFixed(1)}
            </span>
          )}
        </Link>

        {/* Price + Actions */}
        <div className="mt-auto pt-3 border-t border-slate-100 flex items-center justify-between gap-2">
          <div>
            <div className="flex items-baseline gap-2">
              <span className="text-lg font-bold text-slate-900">
                {formatINR(lecture.price)}
              </span>
              {lecture.mrp > lecture.price && (
                <span className="text-xs text-slate-400 line-through">
                  {formatINR(lecture.mrp)}
                </span>
              )}
            </div>
            <span className="text-[11px] text-slate-500">{lecture.validityMonths} Months Validity</span>
          </div>

          <div className="flex items-center gap-1.5">
            <button
              type="button"
              onClick={handleAdd}
              className={`px-3 py-2 rounded-xl text-xs font-semibold flex items-center gap-1.5 transition-all whitespace-nowrap ${
                inCart
                  ? 'bg-emerald-50 text-emerald-700 border border-emerald-200'
                  : 'bg-royal-50 text-royal-700 hover:bg-royal-700 hover:text-white border border-royal-200 hover:border-royal-700'
              }`}
            >
              {inCart ? (
                <>
                  <Check className="w-3.5 h-3.5" />
                  Added
                </>
              ) : (
                <>
                  <ShoppingCart className="w-3.5 h-3.5" />
                  Add
                </>
              )}
            </button>
            <Link
              href={`/lectures/${lecture.slug}`}
              className="p-2 rounded-xl bg-navy-900 text-white hover:bg-royal-700 transition-colors"
              title="View Lecture Details"
            >
              <ArrowRight className="w-4 h-4" />
            </Link>
          </div>
        </div>
      </div>
    </div>
  );
}
