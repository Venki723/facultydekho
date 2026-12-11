'use client';

import React, { useState } from 'react';
import { CreditCard, Lock, ShieldCheck, Smartphone, Landmark, X, CheckCircle2 } from 'lucide-react';
import { formatINR } from '@/lib/format';
import { RazorpayOrderInit } from '@/lib/types';

interface Props {
  orderInit: RazorpayOrderInit;
  onSuccess: (payload: {
    razorpayOrderId: string;
    razorpayPaymentId: string;
    method: string;
  }) => Promise<void>;
  onFailure: (reason: string) => Promise<void>;
  onClose: () => void;
}

export function RazorpayTestModal({ orderInit, onSuccess, onFailure, onClose }: Props) {
  const [method, setMethod] = useState<'UPI' | 'Card' | 'NetBanking'>('UPI');
  const [processing, setProcessing] = useState(false);

  const handleSimulateSuccess = async () => {
    setProcessing(true);
    try {
      const paymentId = `pay_test_${Math.random().toString(36).slice(2, 12)}`;
      await onSuccess({
        razorpayOrderId: orderInit.razorpayOrderId,
        razorpayPaymentId: paymentId,
        method: `Razorpay Test (${method})`,
      });
    } finally {
      setProcessing(false);
    }
  };

  const handleSimulateFailure = async () => {
    setProcessing(true);
    try {
      await onFailure('Simulated payment failure by user in Razorpay Test Mode');
    } finally {
      setProcessing(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 bg-navy-950/75 backdrop-blur-sm flex items-center justify-center p-4">
      <div className="bg-white rounded-2xl max-w-md w-full overflow-hidden shadow-2xl border border-slate-200">
        {/* Razorpay Header */}
        <div className="bg-gradient-to-r from-navy-900 to-royal-800 px-6 py-5 text-white flex items-start justify-between">
          <div>
            <div className="flex items-center gap-2">
              <span className="px-2 py-0.5 rounded bg-amber-400/20 border border-amber-300/40 text-amber-200 text-[10px] font-semibold uppercase tracking-wider">
                Razorpay Test Mode
              </span>
            </div>
            <h3 className="text-lg font-semibold mt-2">FacultyDekho Marketplace</h3>
            <p className="text-xs text-royal-200">Order #{orderInit.orderNumber}</p>
          </div>
          <div className="text-right">
            <button
              type="button"
              onClick={onClose}
              disabled={processing}
              className="text-white/70 hover:text-white mb-1"
            >
              <X className="w-5 h-5" />
            </button>
            <div className="text-2xl font-bold">{formatINR(orderInit.amount)}</div>
          </div>
        </div>

        {/* Body */}
        <div className="p-6 space-y-5">
          <div className="rounded-xl bg-royal-50 border border-royal-100 p-3.5 text-xs text-slate-800 flex items-start gap-2.5">
            <ShieldCheck className="w-4 h-4 text-royal-700 shrink-0 mt-0.5" />
            <span>
              Interactive Razorpay Test Checkout Simulator. No real money is charged and no real card data is collected.
            </span>
          </div>

          <div>
            <p className="text-xs font-semibold uppercase tracking-wider text-slate-500 mb-2.5">
              Select Test Payment Method
            </p>
            <div className="grid grid-cols-3 gap-2">
              {[
                { id: 'UPI', label: 'UPI / QR', icon: Smartphone },
                { id: 'Card', label: 'Test Card', icon: CreditCard },
                { id: 'NetBanking', label: 'NetBanking', icon: Landmark },
              ].map((m) => {
                const Icon = m.icon;
                const active = method === m.id;
                return (
                  <button
                    key={m.id}
                    type="button"
                    onClick={() => setMethod(m.id as 'UPI' | 'Card' | 'NetBanking')}
                    className={`p-3 rounded-xl border text-center transition-all ${
                      active
                        ? 'border-royal-600 bg-royal-50 text-royal-800 shadow-sm'
                        : 'border-slate-200 hover:border-slate-300 text-slate-600'
                    }`}
                  >
                    <Icon className="w-5 h-5 mx-auto mb-1" />
                    <span className="text-xs font-medium block">{m.label}</span>
                  </button>
                );
              })}
            </div>
          </div>

          <div className="rounded-xl bg-slate-50 border border-slate-200 p-3.5 text-xs text-slate-600 space-y-1">
            <div className="flex justify-between">
              <span>Razorpay Order ID</span>
              <span className="font-mono font-medium text-slate-900">{orderInit.razorpayOrderId}</span>
            </div>
            <div className="flex justify-between">
              <span>Payer</span>
              <span className="font-medium text-slate-900">{orderInit.prefill?.email || 'Student'}</span>
            </div>
          </div>

          <div className="space-y-2.5 pt-1">
            <button
              type="button"
              disabled={processing}
              onClick={handleSimulateSuccess}
              className="w-full py-3 px-4 rounded-xl bg-royal-700 hover:bg-royal-800 text-white font-semibold text-sm flex items-center justify-center gap-2 shadow-sm disabled:opacity-60 transition-colors"
            >
              <CheckCircle2 className="w-4 h-4" />
              {processing ? 'Verifying Signature...' : `Pay ${formatINR(orderInit.amount)} (Simulate Success)`}
            </button>

            <button
              type="button"
              disabled={processing}
              onClick={handleSimulateFailure}
              className="w-full py-2.5 px-4 rounded-xl border border-rose-200 text-rose-700 hover:bg-rose-50 font-medium text-xs transition-colors disabled:opacity-60"
            >
              Simulate Payment Failure
            </button>
          </div>

          <p className="text-[11px] text-slate-400 flex items-center justify-center gap-1">
            <Lock className="w-3 h-3" /> Secured by Razorpay Signature Verification
          </p>
        </div>
      </div>
    </div>
  );
}
