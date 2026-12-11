'use client';

import React from 'react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { BookOpen, LayoutDashboard, Lock, ReceiptIndianRupee, UserCog } from 'lucide-react';
import { useAuth } from '@/context/AuthContext';

const NAV_ITEMS = [
  { href: '/student/dashboard', label: 'Dashboard', icon: LayoutDashboard },
  { href: '/student/lectures', label: 'Purchased Lectures', icon: BookOpen },
  { href: '/student/orders', label: 'Order History', icon: ReceiptIndianRupee },
  { href: '/student/profile', label: 'Profile Settings', icon: UserCog },
];

export function StudentShell({
  title,
  subtitle,
  children,
}: {
  title: string;
  subtitle?: string;
  children: React.ReactNode;
}) {
  const pathname = usePathname();
  const { user, loading } = useAuth();

  if (loading) {
    return (
      <div className="w-full px-4 sm:px-8 lg:px-12 py-12">
        <div className="h-72 rounded-3xl bg-white border border-slate-200 animate-pulse" />
      </div>
    );
  }

  if (!user) {
    return (
      <div className="max-w-xl mx-auto px-4 py-16 text-center">
        <div className="bg-white rounded-3xl border border-slate-200 p-8 shadow-card">
          <Lock className="w-10 h-10 text-royal-700 mx-auto mb-3" />
          <h1 className="text-2xl font-bold text-slate-900">Student Login Required</h1>
          <p className="text-sm text-slate-600 mt-2 mb-6">
            Please sign in to access your Student Portal, purchased lectures, and order history.
          </p>
          <div className="flex flex-col sm:flex-row gap-3 justify-center">
            <Link
              href={`/login?redirect=${encodeURIComponent(pathname)}`}
              className="px-6 py-3 rounded-xl bg-royal-700 text-white font-semibold text-sm"
            >
              Sign In
            </Link>
            <Link
              href="/register"
              className="px-6 py-3 rounded-xl border border-slate-300 text-slate-800 font-semibold text-sm"
            >
              Register
            </Link>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-slate-50 pb-14 print:min-h-0 print:bg-white print:pb-0">
      <div className="bg-navy-900 text-white py-8 border-b border-navy-800 print:hidden">
        <div className="w-full px-4 sm:px-8 lg:px-12 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div>
            <span className="text-xs font-semibold uppercase tracking-widest text-sky-300">
              Student Portal
            </span>
            <h1 className="text-2xl sm:text-3xl font-bold mt-0.5">{title}</h1>
            {subtitle && <p className="text-sm text-slate-300 mt-1">{subtitle}</p>}
          </div>
          <div className="flex items-center gap-3 bg-white/10 border border-white/15 rounded-2xl px-4 py-2.5">
            <div className="w-9 h-9 rounded-xl bg-royal-600 flex items-center justify-center font-semibold text-sm">
              {user.name.slice(0, 1).toUpperCase()}
            </div>
            <div className="text-xs">
              <div className="font-semibold text-white">{user.name}</div>
              <div className="text-slate-300">{user.email}</div>
            </div>
          </div>
        </div>
      </div>

      <div className="w-full px-4 sm:px-8 lg:px-12 py-8 print:p-0">
        {/* Horizontal / Responsive Sub-navigation */}
        <div className="flex flex-wrap gap-2 mb-8 print:hidden">
          {NAV_ITEMS.map((item) => {
            const Icon = item.icon;
            const active = pathname === item.href || (item.href === '/student/orders' && pathname.startsWith('/student/orders/'));
            return (
              <Link
                key={item.href}
                href={item.href}
                className={`inline-flex items-center gap-2 px-4 py-2.5 rounded-xl text-sm font-medium border transition-all whitespace-nowrap ${
                  active
                    ? 'bg-navy-900 text-white border-navy-900 shadow-sm'
                    : 'bg-white text-slate-700 border-slate-200 hover:border-royal-300 hover:text-royal-700'
                }`}
              >
                <Icon className="w-4 h-4" />
                {item.label}
              </Link>
            );
          })}
        </div>

        {children}
      </div>
    </div>
  );
}
