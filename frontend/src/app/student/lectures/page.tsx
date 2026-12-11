'use client';

import React, { useEffect, useState } from 'react';
import Link from 'next/link';
import { BookOpen, CheckCircle2, Clock, HardDrive } from 'lucide-react';
import { api } from '@/lib/api';
import { formatDate, formatINR } from '@/lib/format';
import { PurchasedLectureEntry } from '@/lib/types';
import { useAuth } from '@/context/AuthContext';
import { StudentShell } from '@/components/StudentShell';

export default function PurchasedLecturesPage() {
  const { user } = useAuth();
  const [entries, setEntries] = useState<PurchasedLectureEntry[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!user) return;
    api
      .getStudentDashboard()
      .then((res) => setEntries(res.purchasedLectures))
      .finally(() => setLoading(false));
  }, [user]);

  return (
    <StudentShell
      title="Purchased Lectures"
      subtitle="Verified lecture batches confirmed under your account with dispatch & validity details."
    >
      {loading ? (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          {[1, 2].map((n) => (
            <div key={n} className="h-48 rounded-2xl bg-white border border-slate-200 animate-pulse" />
          ))}
        </div>
      ) : entries.length === 0 ? (
        <div className="bg-white rounded-3xl border border-slate-200 p-12 text-center shadow-card">
          <BookOpen className="w-12 h-12 text-slate-300 mx-auto mb-3" />
          <h2 className="text-xl font-bold text-slate-900">No confirmed lectures yet</h2>
          <p className="text-sm text-slate-500 mt-1 mb-6">
            Once an order payment is verified, your purchased lecture details will appear here.
          </p>
          <Link
            href="/courses"
            className="inline-flex px-6 py-3 rounded-xl bg-royal-700 text-white text-sm font-semibold"
          >
            Browse Lecture Catalog
          </Link>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          {entries.map((entry) => (
            <div
              key={`${entry.orderId}-${entry.lecture.id}`}
              className="bg-white rounded-2xl border border-slate-200 p-5 shadow-card flex flex-col sm:flex-row gap-5"
            >
              <img
                src={entry.lecture.thumbnailUrl}
                alt={entry.lecture.title}
                className="w-full sm:w-44 aspect-[16/9] sm:aspect-auto sm:h-32 rounded-xl object-cover bg-navy-900 shrink-0"
              />
              <div className="flex-1 min-w-0 flex flex-col">
                <div className="flex items-center justify-between gap-2 mb-1">
                  <span className="px-2.5 py-0.5 rounded bg-royal-50 text-royal-700 text-[11px] font-semibold">
                    {entry.lecture.category?.code} • {entry.lecture.level}
                  </span>
                  <span className="inline-flex items-center gap-1 text-[11px] font-semibold text-emerald-700">
                    <CheckCircle2 className="w-3.5 h-3.5" />
                    Confirmed
                  </span>
                </div>

                <Link
                  href={`/lectures/${entry.lecture.slug}`}
                  className="font-semibold text-slate-900 hover:text-royal-700 line-clamp-2 text-base"
                >
                  {entry.lecture.title}
                </Link>
                <p className="text-xs text-slate-500 mt-1">
                  Faculty: <strong className="text-slate-700 font-medium">{entry.lecture.faculty?.name}</strong>
                </p>

                <div className="flex flex-wrap gap-3 text-xs text-slate-600 mt-3">
                  <span className="flex items-center gap-1">
                    <Clock className="w-3.5 h-3.5 text-royal-600" />
                    {entry.lecture.validityMonths}M Validity
                  </span>
                  <span className="flex items-center gap-1">
                    <HardDrive className="w-3.5 h-3.5 text-royal-600" />
                    {entry.lecture.deliveryMode}
                  </span>
                </div>

                <div className="mt-auto pt-3 border-t border-slate-100 flex items-center justify-between text-xs gap-2">
                  <span className="text-slate-500">
                    Order <strong className="font-mono text-slate-900">{entry.orderNumber}</strong> •{' '}
                    {formatDate(entry.purchasedAt)} ({formatINR(entry.priceAtPurchase)})
                  </span>
                  <Link
                    href={`/student/orders/${entry.orderId}`}
                    className="font-semibold text-royal-700 hover:underline shrink-0 whitespace-nowrap"
                  >
                    Receipt →
                  </Link>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}
    </StudentShell>
  );
}
