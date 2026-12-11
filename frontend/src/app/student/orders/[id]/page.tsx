'use client';

import React, { Suspense, useCallback, useEffect, useState } from 'react';
import Link from 'next/link';
import { useParams, useSearchParams } from 'next/navigation';
import {
  ArrowLeft,
  CheckCircle2,
  Clock,
  CreditCard,
  Printer,
  ShieldCheck,
  XCircle,
} from 'lucide-react';
import { api } from '@/lib/api';
import { formatDateTime, formatINR } from '@/lib/format';
import { Order, RazorpayOrderInit } from '@/lib/types';
import { useToast } from '@/context/ToastContext';
import { StudentShell } from '@/components/StudentShell';
import { RazorpayTestModal } from '@/components/RazorpayTestModal';

function OrderDetailContent() {
  const params = useParams<{ id: string }>();
  const searchParams = useSearchParams();
  const isConfirmedParam = searchParams.get('confirmed') === 'true';
  const { showToast } = useToast();

  const [order, setOrder] = useState<Order | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [razorpayInit, setRazorpayInit] = useState<RazorpayOrderInit | null>(null);
  const [initiating, setInitiating] = useState(false);

  const loadOrder = useCallback(async () => {
    if (!params?.id) return;
    setLoading(true);
    try {
      const data = await api.getOrderOne(params.id);
      setOrder(data);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Unable to load order');
    } finally {
      setLoading(false);
    }
  }, [params?.id]);

  useEffect(() => {
    loadOrder();
  }, [loadOrder]);

  const handleCompletePendingPayment = async () => {
    if (!order) return;
    setInitiating(true);
    try {
      const init = await api.createRazorpayOrder(order.id);
      setRazorpayInit(init);
    } catch (err) {
      showToast(err instanceof Error ? err.message : 'Unable to start payment', 'error');
    } finally {
      setInitiating(false);
    }
  };

  return (
    <StudentShell
      title={order ? `Order ${order.orderNumber}` : 'Order Details'}
      subtitle="Payment verification status, Razorpay reference IDs, and course summary."
    >
      <div className="mb-5 flex items-center justify-between print:hidden">
        <Link
          href="/student/orders"
          className="inline-flex items-center gap-1.5 text-xs font-semibold text-royal-700 hover:underline"
        >
          <ArrowLeft className="w-3.5 h-3.5" />
          Back to Order History
        </Link>
        {order && (
          <button
            type="button"
            onClick={() => window.print()}
            className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl border border-slate-200 bg-white text-xs font-semibold text-slate-800 hover:bg-slate-50"
          >
            <Printer className="w-3.5 h-3.5" />
            Print Receipt
          </button>
        )}
      </div>

      {loading ? (
        <div className="h-72 rounded-3xl bg-white border border-slate-200 animate-pulse" />
      ) : error || !order ? (
        <div className="bg-white rounded-3xl border border-slate-200 p-10 text-center text-rose-700 font-medium">
          {error || 'Order not found'}
        </div>
      ) : (
        <div className="space-y-6">
          {/* Print-Only Official Receipt Header */}
          <div className="hidden print:flex items-start justify-between border-b-2 border-slate-900 pb-4">
            <div>
              <div className="text-xl font-bold text-slate-900">FacultyDekho</div>
              <p className="text-xs text-slate-600">Online Lecture Marketplace • Payment Receipt</p>
              <p className="text-xs text-slate-500 mt-0.5">facultydekho@gmail.com • +91 98200 45120</p>
            </div>
            <div className="text-right text-xs">
              <div className="font-bold text-slate-900 text-sm">Receipt #{order.orderNumber}</div>
              <div className="text-slate-600 mt-0.5">Date: {formatDateTime(order.createdAt)}</div>
              <div className="font-semibold text-slate-800 mt-0.5">Status: {order.status}</div>
            </div>
          </div>

          {/* Payment Confirmation / Status Banner */}
          {order.status === 'PAID' ? (
            <div className="rounded-3xl bg-emerald-950 text-white p-6 sm:p-8 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 shadow-card print:bg-emerald-50 print:text-slate-900 print:border print:border-emerald-300 print:shadow-none print:rounded-xl print:p-4 print:break-inside-avoid">
              <div className="flex items-start gap-4">
                <div className="w-12 h-12 rounded-2xl bg-emerald-500/20 border border-emerald-400/30 flex items-center justify-center shrink-0 print:bg-emerald-100 print:border-emerald-300">
                  <CheckCircle2 className="w-7 h-7 text-emerald-400 print:text-emerald-700" />
                </div>
                <div>
                  <span className="text-xs font-semibold uppercase tracking-widest text-emerald-300 print:text-emerald-800">
                    {isConfirmedParam ? 'Payment Confirmed!' : 'Verified & Paid'}
                  </span>
                  <h2 className="text-xl sm:text-2xl font-bold mt-0.5 print:text-lg print:text-slate-900">
                    Thank you! Your lecture order is confirmed.
                  </h2>
                  <p className="text-xs sm:text-sm text-emerald-100/90 mt-1 print:text-slate-700">
                    Order <strong>{order.orderNumber}</strong> has been verified via Razorpay. Dispatch &amp; batch activation instructions have been recorded to your account.
                  </p>
                </div>
              </div>
              <Link
                href="/student/lectures"
                className="px-5 py-3 rounded-xl bg-white text-emerald-950 font-semibold text-xs shrink-0 hover:bg-emerald-50 whitespace-nowrap print:hidden"
              >
                View Purchased Lectures →
              </Link>
            </div>
          ) : (
            <div className="rounded-3xl bg-amber-50 border border-amber-200 p-6 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 print:rounded-xl print:p-4 print:break-inside-avoid">
              <div className="flex items-start gap-4">
                {order.status === 'FAILED' ? (
                  <XCircle className="w-8 h-8 text-rose-600 shrink-0" />
                ) : (
                  <Clock className="w-8 h-8 text-amber-600 shrink-0" />
                )}
                <div>
                  <h2 className="text-lg font-bold text-slate-900">
                    Payment {order.status === 'FAILED' ? 'Failed' : 'Pending'}
                  </h2>
                  <p className="text-xs text-slate-600 mt-0.5">
                    Complete your Razorpay test payment to confirm this lecture order.
                  </p>
                </div>
              </div>
              <button
                type="button"
                disabled={initiating}
                onClick={handleCompletePendingPayment}
                className="px-5 py-3 rounded-xl bg-royal-700 hover:bg-royal-800 text-white font-semibold text-xs flex items-center gap-2 shrink-0 whitespace-nowrap print:hidden"
              >
                <CreditCard className="w-4 h-4" />
                {initiating ? 'Starting Checkout...' : `Pay ${formatINR(order.totalAmount)} Now`}
              </button>
            </div>
          )}

          {/* Order Items & Payment Info */}
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 print:grid-cols-1 print:gap-5">
            <div className="lg:col-span-8 bg-white rounded-3xl border border-slate-200 p-6 shadow-card print:shadow-none print:rounded-xl print:border-slate-300 print:break-inside-avoid">
              <h3 className="text-base font-bold text-slate-900 border-b border-slate-100 pb-3 mb-4">
                Ordered Lectures ({order.items.length})
              </h3>
              <div className="divide-y divide-slate-100">
                {order.items.map((item) => (
                  <div key={item.id} className="py-4 flex items-start justify-between gap-4">
                    <div>
                      <span className="inline-block px-2 py-0.5 rounded bg-royal-50 text-royal-700 text-[11px] font-semibold mb-1">
                        {item.categoryCode}
                      </span>
                      <p className="font-semibold text-slate-900 text-sm sm:text-base">
                        {item.lectureTitle}
                      </p>
                      <p className="text-xs text-slate-500 mt-0.5">Faculty: {item.facultyName}</p>
                    </div>
                    <div className="font-bold text-slate-900 shrink-0">
                      {formatINR(item.priceAtPurchase)}
                    </div>
                  </div>
                ))}
              </div>
              <div className="pt-4 mt-2 border-t border-slate-200 flex items-center justify-between text-lg font-bold text-slate-900">
                <span>Total Paid</span>
                <span>{formatINR(order.totalAmount)}</span>
              </div>
            </div>

            <div className="lg:col-span-4 space-y-5">
              <div className="bg-white rounded-3xl border border-slate-200 p-6 shadow-card space-y-3 text-xs print:shadow-none print:rounded-xl print:border-slate-300 print:break-inside-avoid">
                <h3 className="text-sm font-bold text-slate-900 border-b border-slate-100 pb-2.5 flex items-center gap-2">
                  <ShieldCheck className="w-4 h-4 text-royal-700" />
                  Payment &amp; Billing Summary
                </h3>
                <div className="flex justify-between gap-2">
                  <span className="text-slate-500">Order Date</span>
                  <span className="font-medium text-slate-900">{formatDateTime(order.createdAt)}</span>
                </div>
                <div className="flex justify-between gap-2">
                  <span className="text-slate-500">Billing Name</span>
                  <span className="font-medium text-slate-900">{order.billingName}</span>
                </div>
                <div className="flex justify-between gap-2">
                  <span className="text-slate-500">Billing Email</span>
                  <span className="font-medium text-slate-900">{order.billingEmail}</span>
                </div>
                <div className="flex justify-between gap-2">
                  <span className="text-slate-500">Razorpay Order ID</span>
                  <span className="font-mono font-medium text-slate-900">
                    {order.razorpayOrderId || '—'}
                  </span>
                </div>
                {order.payments?.[0] && (
                  <>
                    <div className="flex justify-between gap-2">
                      <span className="text-slate-500">Payment ID</span>
                      <span className="font-mono font-medium text-slate-900">
                        {order.payments[0].razorpayPaymentId || '—'}
                      </span>
                    </div>
                    <div className="flex justify-between gap-2">
                      <span className="text-slate-500">Method</span>
                      <span className="font-medium text-slate-900">
                        {order.payments[0].method || 'Razorpay'}
                      </span>
                    </div>
                    <div className="flex justify-between gap-2">
                      <span className="text-slate-500">Verification</span>
                      <span className="font-semibold text-emerald-700">{order.payments[0].status}</span>
                    </div>
                  </>
                )}
              </div>
            </div>
          </div>

          <p className="hidden print:block pt-4 border-t border-slate-200 text-xs text-slate-500 text-center">
            This is a computer-generated payment receipt from FacultyDekho EdTech Marketplace (facultydekho@gmail.com).
          </p>
        </div>
      )}

      {razorpayInit && (
        <RazorpayTestModal
          orderInit={razorpayInit}
          onSuccess={async ({ razorpayOrderId, razorpayPaymentId, method }) => {
            await api.verifyRazorpayPayment({
              orderId: razorpayInit.orderId,
              razorpayOrderId,
              razorpayPaymentId,
              method,
              mode: 'TEST_SIMULATOR',
            });
            setRazorpayInit(null);
            showToast('Payment verified & confirmed!', 'success');
            loadOrder();
          }}
          onFailure={async (reason) => {
            await api.failRazorpayPayment({
              orderId: razorpayInit.orderId,
              razorpayOrderId: razorpayInit.razorpayOrderId,
              reason,
            });
            setRazorpayInit(null);
            showToast('Payment marked failed', 'error');
            loadOrder();
          }}
          onClose={() => setRazorpayInit(null)}
        />
      )}
    </StudentShell>
  );
}

export default function StudentOrderDetailsPage() {
  return (
    <Suspense fallback={<div className="p-10 text-center text-sm text-slate-500">Loading order...</div>}>
      <OrderDetailContent />
    </Suspense>
  );
}
