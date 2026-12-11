'use client';

import React, { useEffect, useState } from 'react';
import Link from 'next/link';
import { api } from '@/lib/api';
import { formatDate, formatINR } from '@/lib/format';
import { Order } from '@/lib/types';
import { useAuth } from '@/context/AuthContext';
import { StudentShell } from '@/components/StudentShell';

export default function StudentOrdersPage() {
  const { user } = useAuth();
  const [orders, setOrders] = useState<Order[]>([]);
  const [statusFilter, setStatusFilter] = useState('ALL');
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!user) return;
    api
      .getMyOrders()
      .then(setOrders)
      .finally(() => setLoading(false));
  }, [user]);

  const filtered =
    statusFilter === 'ALL' ? orders : orders.filter((o) => o.status === statusFilter);

  return (
    <StudentShell
      title="Order History"
      subtitle="View all placed orders, Razorpay payment references, and confirmation receipts."
    >
      <div className="flex flex-wrap gap-2 mb-6">
        {['ALL', 'PAID', 'PENDING', 'FAILED'].map((st) => (
          <button
            key={st}
            type="button"
            onClick={() => setStatusFilter(st)}
            className={`px-4 py-2 rounded-xl text-xs font-semibold border transition-colors ${
              statusFilter === st
                ? 'bg-royal-700 text-white border-royal-700'
                : 'bg-white text-slate-700 border-slate-200 hover:bg-slate-50'
            }`}
          >
            {st === 'ALL' ? 'All Orders' : st}
          </button>
        ))}
      </div>

      <div className="bg-white rounded-3xl border border-slate-200 shadow-card overflow-hidden">
        {loading ? (
          <div className="p-8 space-y-3">
            {[1, 2, 3].map((n) => (
              <div key={n} className="h-14 rounded-xl bg-slate-100 animate-pulse" />
            ))}
          </div>
        ) : filtered.length === 0 ? (
          <div className="p-12 text-center">
            <p className="font-semibold text-slate-900">No orders in this category</p>
            <Link
              href="/courses"
              className="inline-block mt-4 px-5 py-2.5 rounded-xl bg-royal-700 text-white text-xs font-semibold"
            >
              Browse Courses
            </Link>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left text-sm">
              <thead className="bg-slate-50 text-xs font-semibold uppercase text-slate-500 border-b border-slate-200">
                <tr>
                  <th className="px-6 py-4 whitespace-nowrap">Order Number</th>
                  <th className="px-6 py-4">Courses</th>
                  <th className="px-6 py-4 whitespace-nowrap">Date</th>
                  <th className="px-6 py-4 whitespace-nowrap">Amount</th>
                  <th className="px-6 py-4 whitespace-nowrap">Payment Status</th>
                  <th className="px-6 py-4 text-right whitespace-nowrap">Details</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {filtered.map((ord) => (
                  <tr key={ord.id} className="hover:bg-slate-50/70">
                    <td className="px-6 py-4 font-mono text-xs font-semibold text-slate-900 whitespace-nowrap">
                      {ord.orderNumber}
                    </td>
                    <td className="px-6 py-4">
                      <div className="font-medium text-slate-900">
                        {ord.items.map((i) => i.lectureTitle).join(', ')}
                      </div>
                      <div className="text-xs text-slate-500 mt-0.5">
                        {ord.items.length} lecture{ord.items.length > 1 ? 's' : ''}
                      </div>
                    </td>
                    <td className="px-6 py-4 text-xs text-slate-600 whitespace-nowrap">{formatDate(ord.createdAt)}</td>
                    <td className="px-6 py-4 font-bold text-slate-900 whitespace-nowrap">
                      {formatINR(ord.totalAmount)}
                    </td>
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
                        className="inline-flex items-center justify-center whitespace-nowrap px-3.5 py-1.5 rounded-lg bg-royal-50 text-royal-700 hover:bg-royal-700 hover:text-white text-xs font-semibold transition-colors"
                      >
                        {ord.status === 'PENDING' ? 'Pay Now' : 'View Order'}
                      </Link>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </StudentShell>
  );
}
