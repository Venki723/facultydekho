'use client';

import React, { useEffect, useState } from 'react';
import Link from 'next/link';
import { ArrowRight, CheckCircle2, Clock, CreditCard, PackageCheck } from 'lucide-react';
import { api } from '@/lib/api';
import { formatDate, formatINR } from '@/lib/format';
import { StudentDashboardData } from '@/lib/types';
import { useAuth } from '@/context/AuthContext';
import { StudentShell } from '@/components/StudentShell';

export default function StudentDashboardPage() {
  const { user } = useAuth();
  const [data, setData] = useState<StudentDashboardData | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!user) return;
    api
      .getStudentDashboard()
      .then(setData)
      .finally(() => setLoading(false));
  }, [user]);

  return (
    <StudentShell
      title="Student Dashboard"
      subtitle="Track your total orders, payment confirmations, and purchased lecture batches."
    >
      {loading || !data ? (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
          {[1, 2, 3, 4].map((n) => (
            <div key={n} className="h-28 rounded-2xl bg-white border border-slate-200 animate-pulse" />
          ))}
        </div>
      ) : (
        <div className="space-y-8">
          {/* KPI Cards */}
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
            <div className="bg-white rounded-2xl border border-slate-200 p-5 shadow-card">
              <div className="flex items-center justify-between text-slate-500 text-xs font-semibold uppercase">
                <span>Total Orders</span>
                <PackageCheck className="w-5 h-5 text-royal-700" />
              </div>
              <div className="text-3xl font-bold text-slate-900 mt-2">{data.stats.totalOrders}</div>
              <p className="text-xs text-slate-500 mt-1">All lecture purchases placed</p>
            </div>

            <div className="bg-white rounded-2xl border border-slate-200 p-5 shadow-card">
              <div className="flex items-center justify-between text-slate-500 text-xs font-semibold uppercase">
                <span>Successful Payments</span>
                <CheckCircle2 className="w-5 h-5 text-emerald-600" />
              </div>
              <div className="text-3xl font-bold text-emerald-700 mt-2">
                {data.stats.successfulPayments}
              </div>
              <p className="text-xs text-slate-500 mt-1">Verified &amp; confirmed batches</p>
            </div>

            <div className="bg-white rounded-2xl border border-slate-200 p-5 shadow-card">
              <div className="flex items-center justify-between text-slate-500 text-xs font-semibold uppercase">
                <span>Pending Payments</span>
                <Clock className="w-5 h-5 text-amber-600" />
              </div>
              <div className="text-3xl font-bold text-amber-600 mt-2">
                {data.stats.pendingPayments}
              </div>
              <p className="text-xs text-slate-500 mt-1">Awaiting Razorpay checkout</p>
            </div>

            <div className="bg-white rounded-2xl border border-slate-200 p-5 shadow-card">
              <div className="flex items-center justify-between text-slate-500 text-xs font-semibold uppercase">
                <span>Total Invested</span>
                <CreditCard className="w-5 h-5 text-slate-800" />
              </div>
              <div className="text-3xl font-bold text-slate-900 mt-2">
                {formatINR(data.stats.totalSpent)}
              </div>
              <p className="text-xs text-slate-500 mt-1">Confirmed order spend</p>
            </div>
          </div>

          {/* Recent Purchases */}
          <div className="bg-white rounded-3xl border border-slate-200 shadow-card overflow-hidden">
            <div className="px-6 py-5 border-b border-slate-100 flex items-center justify-between">
              <div>
                <h2 className="text-lg font-bold text-slate-900">Recent Purchases</h2>
                <p className="text-xs text-slate-500">Click any order to view payment receipt &amp; details.</p>
              </div>
              <Link
                href="/student/orders"
                className="text-xs font-semibold text-royal-700 hover:underline flex items-center gap-1 whitespace-nowrap"
              >
                View All Orders <ArrowRight className="w-3.5 h-3.5" />
              </Link>
            </div>

            {data.recentPurchases.length === 0 ? (
              <div className="p-10 text-center">
                <p className="text-sm text-slate-600 mb-4">You haven&apos;t placed any orders yet.</p>
                <Link
                  href="/courses"
                  className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-royal-700 text-white text-xs font-semibold"
                >
                  Explore Lectures
                </Link>
              </div>
            ) : (
              <div className="overflow-x-auto">
                <table className="w-full text-left text-sm">
                  <thead className="bg-slate-50 text-xs font-semibold uppercase text-slate-500 border-b border-slate-200">
                    <tr>
                      <th className="px-6 py-3.5 whitespace-nowrap">Order #</th>
                      <th className="px-6 py-3.5">Lectures</th>
                      <th className="px-6 py-3.5 whitespace-nowrap">Date</th>
                      <th className="px-6 py-3.5 whitespace-nowrap">Amount</th>
                      <th className="px-6 py-3.5 whitespace-nowrap">Status</th>
                      <th className="px-6 py-3.5 text-right whitespace-nowrap">Action</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100">
                    {data.recentPurchases.map((ord) => (
                      <tr key={ord.id} className="hover:bg-slate-50/70">
                        <td className="px-6 py-4 font-mono font-semibold text-slate-900 text-xs whitespace-nowrap">
                          {ord.orderNumber}
                        </td>
                        <td className="px-6 py-4">
                          <div className="font-medium text-slate-900 line-clamp-1">
                            {ord.items[0]?.lectureTitle}
                          </div>
                          {ord.items.length > 1 && (
                            <span className="text-xs text-slate-500">
                              +{ord.items.length - 1} more batch
                            </span>
                          )}
                        </td>
                        <td className="px-6 py-4 text-xs text-slate-600 whitespace-nowrap">{formatDate(ord.createdAt)}</td>
                        <td className="px-6 py-4 font-semibold text-slate-900 whitespace-nowrap">{formatINR(ord.totalAmount)}</td>
                        <td className="px-6 py-4 whitespace-nowrap">
                          <span
                            className={`inline-flex px-2.5 py-1 rounded-full text-xs font-semibold ${
                              ord.status === 'PAID'
                                ? 'bg-emerald-100 text-emerald-800'
                                : ord.status === 'PENDING'
                                  ? 'bg-amber-100 text-amber-800'
                                  : 'bg-rose-100 text-rose-800'
                            }`}
                          >
                            {ord.status}
                          </span>
                        </td>
                        <td className="px-6 py-4 text-right whitespace-nowrap">
                          <Link
                            href={`/student/orders/${ord.id}`}
                            className="inline-flex items-center whitespace-nowrap text-xs font-semibold text-royal-700 hover:underline"
                          >
                            {ord.status === 'PENDING' ? 'Complete Payment →' : 'View Receipt →'}
                          </Link>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </div>
        </div>
      )}
    </StudentShell>
  );
}
