'use client';

import React, { Suspense, useEffect, useState } from 'react';
import Link from 'next/link';
import { useRouter, useSearchParams } from 'next/navigation';
import { Lock, ShieldCheck, ArrowRight, AlertCircle } from 'lucide-react';
import { api } from '@/lib/api';
import { formatINR } from '@/lib/format';
import { Lecture, RazorpayOrderInit } from '@/lib/types';
import { useAuth } from '@/context/AuthContext';
import { useCart } from '@/context/CartContext';
import { useToast } from '@/context/ToastContext';
import { RazorpayTestModal } from '@/components/RazorpayTestModal';

declare global {
  interface Window {
    Razorpay?: new (options: Record<string, unknown>) => { open: () => void };
  }
}

function loadRazorpayScript(): Promise<boolean> {
  return new Promise((resolve) => {
    if (typeof window !== 'undefined' && window.Razorpay) {
      resolve(true);
      return;
    }
    const script = document.createElement('script');
    script.src = 'https://checkout.razorpay.com/v1/checkout.js';
    script.onload = () => resolve(true);
    script.onerror = () => resolve(false);
    document.body.appendChild(script);
  });
}

function CheckoutContent() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const lectureIdParam = searchParams.get('lectureId');

  const { user, loading: authLoading } = useAuth();
  const { items: cartItems, clearCart } = useCart();
  const { showToast } = useToast();

  const [checkoutLectures, setCheckoutLectures] = useState<Lecture[]>([]);
  const [loadingLectures, setLoadingLectures] = useState(true);
  const [billingName, setBillingName] = useState('');
  const [billingEmail, setBillingEmail] = useState('');
  const [billingPhone, setBillingPhone] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState('');

  const [razorpayInit, setRazorpayInit] = useState<RazorpayOrderInit | null>(null);

  useEffect(() => {
    if (user) {
      setBillingName(user.name || '');
      setBillingEmail(user.email || '');
      setBillingPhone(user.studentProfile?.phone || '');
    }
  }, [user]);

  useEffect(() => {
    let active = true;
    async function resolveItems() {
      setLoadingLectures(true);
      try {
        if (lectureIdParam) {
          const lec = await api.getLectureOne(lectureIdParam);
          if (active) setCheckoutLectures([lec]);
        } else {
          if (active) setCheckoutLectures(cartItems);
        }
      } catch {
        if (active) setCheckoutLectures(cartItems);
      } finally {
        if (active) setLoadingLectures(false);
      }
    }
    resolveItems();
    return () => {
      active = false;
    };
  }, [lectureIdParam, cartItems]);

  const totalAmount = checkoutLectures.reduce((sum, l) => sum + l.price, 0);

  const handlePayNow = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!user) {
      router.push(`/login?redirect=${encodeURIComponent('/checkout')}`);
      return;
    }
    if (checkoutLectures.length === 0) return;

    setSubmitting(true);
    setError('');
    try {
      const order = await api.createOrder({
        lectureIds: checkoutLectures.map((l) => l.id),
        billingName,
        billingEmail,
        billingPhone,
      });

      const init = await api.createRazorpayOrder(order.id);

      if (!init.isTestSimulator) {
        const loaded = await loadRazorpayScript();
        if (loaded && window.Razorpay) {
          const rzp = new window.Razorpay({
            key: init.keyId,
            amount: init.amountInPaise,
            currency: init.currency,
            name: 'FacultyDekho',
            description: `Order #${init.orderNumber}`,
            order_id: init.razorpayOrderId,
            prefill: {
              name: billingName,
              email: billingEmail,
              contact: billingPhone,
            },
            theme: { color: '#1D4ED8' },
            handler: async (response: {
              razorpay_order_id: string;
              razorpay_payment_id: string;
              razorpay_signature: string;
            }) => {
              await api.verifyRazorpayPayment({
                orderId: init.orderId,
                razorpayOrderId: response.razorpay_order_id,
                razorpayPaymentId: response.razorpay_payment_id,
                razorpaySignature: response.razorpay_signature,
                mode: 'RAZORPAY',
              });
              if (!lectureIdParam) clearCart();
              showToast('Payment verified & order confirmed!', 'success');
              router.push(`/student/orders/${init.orderId}?confirmed=true`);
            },
          });
          rzp.open();
          setSubmitting(false);
          return;
        }
      }

      // Open interactive Razorpay Test Mode Checkout Simulator
      setRazorpayInit(init);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Unable to initiate payment');
    } finally {
      setSubmitting(false);
    }
  };

  if (authLoading || loadingLectures) {
    return (
      <div className="w-full px-4 sm:px-8 lg:px-12 py-12">
        <div className="h-80 rounded-3xl bg-white border border-slate-200 animate-pulse" />
      </div>
    );
  }

  if (!user) {
    return (
      <div className="max-w-xl mx-auto px-4 py-16 text-center">
        <div className="bg-white rounded-3xl border border-slate-200 p-8 shadow-card">
          <Lock className="w-10 h-10 text-royal-700 mx-auto mb-3" />
          <h1 className="text-2xl font-bold text-slate-900">Sign in to Complete Checkout</h1>
          <p className="text-sm text-slate-600 mt-2 mb-6">
            Log in or register a student account so your order history and payment confirmation stay saved to your dashboard.
          </p>
          <div className="flex flex-col sm:flex-row gap-3 justify-center">
            <Link
              href={`/login?redirect=${encodeURIComponent('/checkout')}`}
              className="px-6 py-3 rounded-xl bg-royal-700 text-white font-semibold text-sm hover:bg-royal-800"
            >
              Student Login
            </Link>
            <Link
              href={`/register?redirect=${encodeURIComponent('/checkout')}`}
              className="px-6 py-3 rounded-xl border border-slate-300 text-slate-800 font-semibold text-sm hover:bg-slate-50"
            >
              Create Account
            </Link>
          </div>
        </div>
      </div>
    );
  }

  if (checkoutLectures.length === 0) {
    return (
      <div className="max-w-xl mx-auto px-4 py-16 text-center">
        <div className="bg-white rounded-3xl border border-slate-200 p-8 shadow-card">
          <h1 className="text-2xl font-bold text-slate-900">No Courses Selected</h1>
          <p className="text-sm text-slate-600 mt-2 mb-6">
            Add one or more lecture batches to your cart before checking out.
          </p>
          <Link
            href="/courses"
            className="inline-flex items-center gap-2 px-6 py-3 rounded-xl bg-royal-700 text-white font-semibold text-sm"
          >
            Browse Lectures <ArrowRight className="w-4 h-4" />
          </Link>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-slate-50 py-10">
      <div className="w-full px-4 sm:px-8 lg:px-12">
        <h1 className="text-3xl font-bold text-slate-900 mb-2">Secure Checkout</h1>
        <p className="text-sm text-slate-600 mb-8">
          Complete your billing details and pay securely via Razorpay Test Mode.
        </p>

        {error && (
          <div className="mb-6 rounded-2xl bg-rose-50 border border-rose-200 p-4 flex items-center gap-3 text-sm text-rose-800">
            <AlertCircle className="w-5 h-5 shrink-0" />
            <span>{error}</span>
          </div>
        )}

        <form onSubmit={handlePayNow} className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
          <div className="lg:col-span-7 bg-white rounded-3xl border border-slate-200 p-6 sm:p-8 shadow-card space-y-5">
            <h2 className="text-lg font-bold text-slate-900 border-b border-slate-100 pb-3">
              Student Billing Details
            </h2>

            <div>
              <label className="block text-xs font-semibold text-slate-600 uppercase tracking-wider mb-1.5">
                Full Name *
              </label>
              <input
                type="text"
                required
                value={billingName}
                onChange={(e) => setBillingName(e.target.value)}
                className="w-full px-4 py-3 rounded-xl bg-white border border-slate-200 text-slate-900 text-sm outline-none focus:border-royal-600"
              />
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="block text-xs font-semibold text-slate-600 uppercase tracking-wider mb-1.5">
                  Email Address *
                </label>
                <input
                  type="email"
                  required
                  value={billingEmail}
                  onChange={(e) => setBillingEmail(e.target.value)}
                  className="w-full px-4 py-3 rounded-xl bg-white border border-slate-200 text-slate-900 text-sm outline-none focus:border-royal-600"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold text-slate-600 uppercase tracking-wider mb-1.5">
                  Phone Number *
                </label>
                <input
                  type="tel"
                  required
                  value={billingPhone}
                  onChange={(e) => setBillingPhone(e.target.value)}
                  placeholder="+91 98XXXXXXXX"
                  className="w-full px-4 py-3 rounded-xl bg-white border border-slate-200 text-slate-900 placeholder:text-slate-400 text-sm outline-none focus:border-royal-600"
                />
              </div>
            </div>

            <div className="rounded-2xl bg-royal-50 border border-royal-100 p-4 text-xs text-slate-800 flex items-start gap-3">
              <ShieldCheck className="w-5 h-5 text-royal-700 shrink-0 mt-0.5" />
              <div>
                <p className="font-semibold">Razorpay Test Mode Payment</p>
                <p className="text-slate-600 mt-0.5">
                  Order creation and signature verification run securely on our NestJS backend without exposing secret keys.
                </p>
              </div>
            </div>
          </div>

          <aside className="lg:col-span-5 bg-white rounded-3xl border border-slate-200 p-6 sm:p-8 shadow-card space-y-5">
            <h2 className="text-lg font-bold text-slate-900 border-b border-slate-100 pb-3">
              Order Review
            </h2>

            <div className="space-y-3 max-h-72 overflow-y-auto pr-1">
              {checkoutLectures.map((l) => (
                <div key={l.id} className="flex items-start justify-between gap-3 text-sm">
                  <div className="min-w-0">
                    <p className="font-semibold text-slate-900 line-clamp-1">{l.title}</p>
                    <p className="text-xs text-slate-500">
                      {l.category.code} • {l.faculty.name}
                    </p>
                  </div>
                  <span className="font-semibold text-slate-900 shrink-0">{formatINR(l.price)}</span>
                </div>
              ))}
            </div>

            <div className="pt-4 border-t border-slate-100 flex items-center justify-between text-xl font-bold text-slate-900">
              <span>Total Amount</span>
              <span>{formatINR(totalAmount)}</span>
            </div>

            <button
              type="submit"
              disabled={submitting}
              className="w-full py-3.5 px-5 rounded-xl bg-royal-700 hover:bg-royal-800 text-white font-semibold text-sm flex items-center justify-center gap-2 shadow-md disabled:opacity-60 transition-colors"
            >
              <Lock className="w-4 h-4" />
              {submitting ? 'Initializing Razorpay...' : `Pay ${formatINR(totalAmount)} via Razorpay`}
            </button>
          </aside>
        </form>
      </div>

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
            if (!lectureIdParam) clearCart();
            setRazorpayInit(null);
            showToast('Payment verified & order confirmed!', 'success');
            router.push(`/student/orders/${razorpayInit.orderId}?confirmed=true`);
          }}
          onFailure={async (reason) => {
            await api.failRazorpayPayment({
              orderId: razorpayInit.orderId,
              razorpayOrderId: razorpayInit.razorpayOrderId,
              reason,
            });
            setRazorpayInit(null);
            showToast('Payment failed. You can retry from Order Details.', 'error');
            router.push(`/student/orders/${razorpayInit.orderId}`);
          }}
          onClose={() => setRazorpayInit(null)}
        />
      )}
    </div>
  );
}

export default function CheckoutPage() {
  return (
    <Suspense fallback={<div className="w-full p-10 text-sm text-slate-500">Loading checkout...</div>}>
      <CheckoutContent />
    </Suspense>
  );
}
