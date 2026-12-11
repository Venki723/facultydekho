'use client';

import React, { useEffect, useState } from 'react';
import Link from 'next/link';
import { useParams, useRouter } from 'next/navigation';
import {
  ArrowLeft,
  BookOpen,
  Calendar,
  Check,
  Clock,
  Eye,
  Globe,
  HardDrive,
  ShieldCheck,
  ShoppingCart,
  Star,
  Zap,
} from 'lucide-react';
import { api } from '@/lib/api';
import { discountPercent, formatINR } from '@/lib/format';
import { Lecture } from '@/lib/types';
import { useCart } from '@/context/CartContext';
import { useToast } from '@/context/ToastContext';
import { LectureCard } from '@/components/LectureCard';

export default function LectureDetailsPage() {
  const params = useParams<{ slug: string }>();
  const router = useRouter();
  const { addItem, isInCart } = useCart();
  const { showToast } = useToast();

  const [lecture, setLecture] = useState<Lecture | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    if (!params?.slug) return;
    let active = true;
    setLoading(true);
    api
      .getLectureOne(params.slug)
      .then((data) => {
        if (active) setLecture(data);
      })
      .catch((err) => {
        if (active) setError(err instanceof Error ? err.message : 'Lecture not found');
      })
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => {
      active = false;
    };
  }, [params?.slug]);

  if (loading) {
    return (
      <div className="w-full px-4 sm:px-8 lg:px-12 py-12">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
          <div className="lg:col-span-8 h-96 rounded-3xl bg-white border border-slate-200 animate-pulse" />
          <div className="lg:col-span-4 h-96 rounded-3xl bg-white border border-slate-200 animate-pulse" />
        </div>
      </div>
    );
  }

  if (error || !lecture) {
    return (
      <div className="max-w-3xl mx-auto px-4 py-16 text-center">
        <h1 className="text-2xl font-bold text-slate-900">Lecture Not Found</h1>
        <p className="text-slate-600 mt-2 mb-6">{error || 'This lecture listing is unavailable.'}</p>
        <Link
          href="/courses"
          className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-royal-700 text-white text-sm font-semibold"
        >
          <ArrowLeft className="w-4 h-4" />
          Browse All Lectures
        </Link>
      </div>
    );
  }

  const inCart = isInCart(lecture.id);
  const discount = discountPercent(lecture.price, lecture.mrp);

  const handleAddToCart = () => {
    if (!inCart) {
      addItem(lecture);
      showToast('Added lecture to your cart', 'success');
    }
  };

  const handleBuyNow = () => {
    if (!inCart) addItem(lecture);
    router.push(`/checkout?lectureId=${encodeURIComponent(lecture.id)}`);
  };

  return (
    <div className="min-h-screen bg-slate-50 pb-16">
      {/* Breadcrumb Bar */}
      <div className="bg-navy-900 text-white py-8 border-b border-navy-800">
        <div className="w-full px-4 sm:px-8 lg:px-12">
          <div className="flex flex-wrap items-center gap-2 text-xs text-royal-200 mb-4">
            <Link href="/" className="hover:text-white">
              Home
            </Link>
            <span>/</span>
            <Link href={`/courses?category=${lecture.category.code}`} className="hover:text-white">
              {lecture.category.code} Courses
            </Link>
            <span>/</span>
            <span className="text-white font-medium truncate">{lecture.subject}</span>
          </div>

          <div className="flex flex-wrap items-center gap-2 mb-3">
            <span className="px-3 py-1 rounded-lg bg-royal-600 text-white text-xs font-semibold">
              {lecture.category.code}
            </span>
            <span className="px-3 py-1 rounded-lg bg-white/10 text-slate-200 text-xs font-medium">
              {lecture.level}
            </span>
            <span className="px-3 py-1 rounded-lg bg-white/10 text-sky-200 text-xs font-medium">
              {lecture.subject}
            </span>
          </div>

          <h1 className="text-2xl sm:text-4xl font-bold max-w-4xl leading-tight">
            {lecture.title}
          </h1>
        </div>
      </div>

      {/* Main Content */}
      <div className="w-full px-4 sm:px-8 lg:px-12 -mt-2 pt-8">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
          {/* Left Details Column */}
          <div className="lg:col-span-8 space-y-8">
            {/* Preview Banner */}
            <div className="bg-white rounded-3xl border border-slate-200 overflow-hidden shadow-card">
              <div className="aspect-[16/9] bg-navy-900 overflow-hidden">
                <img
                  src={lecture.thumbnailUrl}
                  alt={lecture.title}
                  className="w-full h-full object-cover"
                />
              </div>
              <div className="p-6 sm:p-8">
                <h2 className="text-xl font-bold text-slate-900 mb-3">Course Overview</h2>
                <p className="text-slate-700 leading-relaxed text-sm sm:text-base">
                  {lecture.description}
                </p>

                <div className="grid grid-cols-2 sm:grid-cols-3 gap-4 mt-8 pt-6 border-t border-slate-100">
                  <div className="flex items-start gap-3">
                    <Clock className="w-5 h-5 text-royal-700 shrink-0 mt-0.5" />
                    <div>
                      <div className="text-xs text-slate-500">Duration</div>
                      <div className="text-sm font-semibold text-slate-900">{lecture.durationHours} Hours</div>
                    </div>
                  </div>
                  <div className="flex items-start gap-3">
                    <Calendar className="w-5 h-5 text-royal-700 shrink-0 mt-0.5" />
                    <div>
                      <div className="text-xs text-slate-500">Validity</div>
                      <div className="text-sm font-semibold text-slate-900">{lecture.validityMonths} Months</div>
                    </div>
                  </div>
                  <div className="flex items-start gap-3">
                    <Eye className="w-5 h-5 text-royal-700 shrink-0 mt-0.5" />
                    <div>
                      <div className="text-xs text-slate-500">Views Allowed</div>
                      <div className="text-sm font-semibold text-slate-900">{lecture.viewsAllowed}</div>
                    </div>
                  </div>
                  <div className="flex items-start gap-3">
                    <Globe className="w-5 h-5 text-royal-700 shrink-0 mt-0.5" />
                    <div>
                      <div className="text-xs text-slate-500">Language</div>
                      <div className="text-sm font-semibold text-slate-900">{lecture.language}</div>
                    </div>
                  </div>
                  <div className="flex items-start gap-3">
                    <HardDrive className="w-5 h-5 text-royal-700 shrink-0 mt-0.5" />
                    <div>
                      <div className="text-xs text-slate-500">Delivery Mode</div>
                      <div className="text-sm font-semibold text-slate-900">{lecture.deliveryMode}</div>
                    </div>
                  </div>
                  <div className="flex items-start gap-3">
                    <BookOpen className="w-5 h-5 text-royal-700 shrink-0 mt-0.5" />
                    <div>
                      <div className="text-xs text-slate-500">Subject</div>
                      <div className="text-sm font-semibold text-slate-900">{lecture.subject}</div>
                    </div>
                  </div>
                </div>
              </div>
            </div>

            {/* Faculty Card */}
            <div className="bg-white rounded-3xl border border-slate-200 p-6 sm:p-8 shadow-card">
              <div className="flex items-center justify-between mb-4">
                <h2 className="text-xl font-bold text-slate-900">About the Faculty</h2>
                <Link
                  href={`/faculty/${lecture.faculty.slug}`}
                  className="text-xs font-semibold text-royal-700 hover:underline"
                >
                  View Full Profile →
                </Link>
              </div>
              <div className="flex flex-col sm:flex-row items-start gap-5">
                <img
                  src={lecture.faculty.photoUrl}
                  alt={lecture.faculty.name}
                  className="w-20 h-20 rounded-2xl object-cover border border-slate-200 shrink-0"
                />
                <div className="space-y-1.5">
                  <div className="flex items-center gap-3 flex-wrap">
                    <Link
                      href={`/faculty/${lecture.faculty.slug}`}
                      className="text-lg font-bold text-slate-900 hover:text-royal-700"
                    >
                      {lecture.faculty.name}
                    </Link>
                    {lecture.faculty.rating && (
                      <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full bg-amber-50 text-amber-700 text-xs font-semibold">
                        <Star className="w-3 h-3 fill-amber-400 text-amber-400" />
                        {lecture.faculty.rating.toFixed(1)}
                      </span>
                    )}
                  </div>
                  {lecture.faculty.qualifications && (
                    <p className="text-xs font-semibold text-royal-700">{lecture.faculty.qualifications}</p>
                  )}
                  {lecture.faculty.designation && (
                    <p className="text-sm text-slate-600">{lecture.faculty.designation}</p>
                  )}
                </div>
              </div>
            </div>
          </div>

          {/* Right Purchase Card */}
          <aside className="lg:col-span-4">
            <div className="bg-white rounded-3xl border border-slate-200 p-6 shadow-card sticky top-24 space-y-5">
              <div>
                <span className="text-xs font-semibold uppercase tracking-wider text-slate-500">
                  Batch Fee
                </span>
                <div className="flex items-baseline gap-3 mt-1">
                  <span className="text-3xl font-bold text-slate-900">
                    {formatINR(lecture.price)}
                  </span>
                  {lecture.mrp > lecture.price && (
                    <span className="text-base text-slate-400 line-through">
                      {formatINR(lecture.mrp)}
                    </span>
                  )}
                  {discount > 0 && (
                    <span className="px-2.5 py-0.5 rounded-full bg-emerald-100 text-emerald-800 text-xs font-semibold">
                      Save {discount}%
                    </span>
                  )}
                </div>
                <p className="text-xs text-slate-500 mt-1">Inclusive of digital study notes &amp; GST</p>
              </div>

              <div className="space-y-3">
                <button
                  type="button"
                  onClick={handleBuyNow}
                  className="w-full py-3.5 px-5 rounded-xl bg-royal-700 hover:bg-royal-800 text-white font-semibold text-sm flex items-center justify-center gap-2 shadow-md transition-colors"
                >
                  <Zap className="w-4 h-4" />
                  Buy Now with Razorpay
                </button>

                <button
                  type="button"
                  onClick={handleAddToCart}
                  className={`w-full py-3.5 px-5 rounded-xl font-semibold text-sm flex items-center justify-center gap-2 border transition-colors ${
                    inCart
                      ? 'bg-emerald-50 text-emerald-700 border-emerald-200'
                      : 'bg-white text-slate-800 border-slate-300 hover:bg-slate-50'
                  }`}
                >
                  {inCart ? (
                    <>
                      <Check className="w-4 h-4" />
                      Added to Cart
                    </>
                  ) : (
                    <>
                      <ShoppingCart className="w-4 h-4" />
                      Add to Cart
                    </>
                  )}
                </button>
              </div>

              {inCart && (
                <Link
                  href="/cart"
                  className="block text-center text-xs font-semibold text-royal-700 hover:underline"
                >
                  Go to Cart &amp; Checkout →
                </Link>
              )}

              <div className="pt-4 border-t border-slate-100 space-y-2.5 text-xs text-slate-600">
                <div className="flex items-center gap-2">
                  <ShieldCheck className="w-4 h-4 text-emerald-600 shrink-0" />
                  <span>100% Genuine Authorized Faculty Lecture</span>
                </div>
                <div className="flex items-center gap-2">
                  <ShieldCheck className="w-4 h-4 text-emerald-600 shrink-0" />
                  <span>Instant Order Receipt &amp; Dispatch Tracking</span>
                </div>
                <div className="flex items-center gap-2">
                  <ShieldCheck className="w-4 h-4 text-emerald-600 shrink-0" />
                  <span>Razorpay Test Mode Secured Checkout</span>
                </div>
              </div>
            </div>
          </aside>
        </div>

        {/* Related Lectures */}
        {lecture.relatedLectures && lecture.relatedLectures.length > 0 && (
          <div className="mt-16">
            <h2 className="text-2xl font-bold text-slate-900 mb-6">
              More {lecture.category.code} Lectures
            </h2>
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
              {lecture.relatedLectures.map((rel) => (
                <LectureCard key={rel.id} lecture={rel} />
              ))}
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
