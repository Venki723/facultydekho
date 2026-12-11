'use client';

import React, { useState } from 'react';
import Link from 'next/link';
import { usePathname, useRouter } from 'next/navigation';
import {
  BookOpen,
  ChevronDown,
  GraduationCap,
  LayoutDashboard,
  LogOut,
  Menu,
  Search,
  ShieldCheck,
  ShoppingCart,
  User,
  X,
} from 'lucide-react';
import { useAuth } from '@/context/AuthContext';
import { useCart } from '@/context/CartContext';

const CATEGORIES = [
  { code: 'CA', label: 'CA Courses', href: '/courses?category=CA' },
  { code: 'CS', label: 'CS Courses', href: '/courses?category=CS' },
  { code: 'CMA', label: 'CMA Courses', href: '/courses?category=CMA' },
  { code: 'CFA', label: 'CFA Courses', href: '/courses?category=CFA' },
];

export function Navbar() {
  const pathname = usePathname();
  const router = useRouter();
  const { user, logout } = useAuth();
  const { count } = useCart();

  const [mobileOpen, setMobileOpen] = useState(false);
  const [catDropdown, setCatDropdown] = useState(false);
  const [searchTerm, setSearchTerm] = useState('');

  const handleQuickSearch = (e: React.FormEvent) => {
    e.preventDefault();
    if (!searchTerm.trim()) {
      router.push('/courses');
    } else {
      router.push(`/courses?search=${encodeURIComponent(searchTerm.trim())}`);
    }
    setMobileOpen(false);
  };

  return (
    <header className="sticky top-0 z-40 bg-white/95 backdrop-blur-md border-b border-slate-200 print:hidden">
      {/* Top Announcement Strip */}
      <div className="bg-navy-900 text-slate-200 text-xs py-1.5 px-4 sm:px-8 lg:px-12">
        <div className="w-full flex items-center justify-between gap-4">
          <p className="truncate">
            <span className="font-semibold text-royal-200">New 2026 Exam Batches Live:</span> CA Final, CS Executive, CMA &amp; CFA Recorded Lectures — 100% Genuine Faculty Editions
          </p>
          <div className="hidden sm:flex items-center gap-4 shrink-0 text-slate-300">
            <Link href="/courses" className="hover:text-white transition-colors">
              Browse Catalog
            </Link>
            <span>•</span>
            <a href="mailto:facultydekho@gmail.com" className="hover:text-white transition-colors">
              facultydekho@gmail.com
            </a>
          </div>
        </div>
      </div>

      {/* Main Nav Bar */}
      <div className="w-full px-4 sm:px-8 lg:px-12 h-16 flex items-center justify-between gap-4">
        {/* Brand Logo */}
        <Link href="/" className="flex items-center gap-2.5 shrink-0 group">
          <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-navy-900 via-navy-800 to-royal-700 flex items-center justify-center shadow-sm group-hover:shadow-md transition-shadow">
            <GraduationCap className="w-5 h-5 text-white" />
          </div>
          <div className="leading-tight">
            <span className="text-xl font-bold tracking-tight text-slate-900">
              Faculty<span className="text-royal-700">Dekho</span>
            </span>
            <span className="block text-[10px] font-medium uppercase tracking-widest text-slate-500">
              India&apos;s Lecture Marketplace
            </span>
          </div>
        </Link>

        {/* Desktop Links */}
        <nav className="hidden lg:flex items-center gap-1">
          <Link
            href="/"
            className={`px-3 py-2 rounded-lg text-sm font-medium transition-colors ${
              pathname === '/' ? 'text-royal-700 bg-royal-50' : 'text-slate-700 hover:text-slate-900 hover:bg-slate-100'
            }`}
          >
            Home
          </Link>

          <div
            className="relative"
            onMouseEnter={() => setCatDropdown(true)}
            onMouseLeave={() => setCatDropdown(false)}
          >
            <button
              type="button"
              onClick={() => router.push('/courses')}
              className={`flex items-center gap-1 px-3 py-2 rounded-lg text-sm font-medium transition-colors ${
                pathname.startsWith('/courses')
                  ? 'text-royal-700 bg-royal-50'
                  : 'text-slate-700 hover:text-slate-900 hover:bg-slate-100'
              }`}
            >
              Categories <ChevronDown className="w-4 h-4" />
            </button>
            {catDropdown && (
              <div className="absolute left-0 top-full pt-1 w-56 z-50">
                <div className="bg-white rounded-xl shadow-xl border border-slate-200 py-2">
                  <Link
                    href="/courses"
                    onClick={() => setCatDropdown(false)}
                    className="flex items-center gap-2 px-4 py-2 text-sm font-medium text-slate-900 hover:bg-slate-50"
                  >
                    <BookOpen className="w-4 h-4 text-royal-600" />
                    All Lectures
                  </Link>
                  <div className="my-1 border-t border-slate-100" />
                  {CATEGORIES.map((c) => (
                    <Link
                      key={c.code}
                      href={c.href}
                      onClick={() => setCatDropdown(false)}
                      className="flex items-center justify-between px-4 py-2 text-sm text-slate-700 hover:bg-royal-50 hover:text-royal-700"
                    >
                      <span>{c.label}</span>
                      <span className="text-[11px] font-semibold px-2 py-0.5 rounded bg-slate-100 text-slate-800">
                        {c.code}
                      </span>
                    </Link>
                  ))}
                </div>
              </div>
            )}
          </div>

          <Link
            href="/courses"
            className={`px-3 py-2 rounded-lg text-sm font-medium transition-colors ${
              pathname === '/courses' ? 'text-royal-700 bg-royal-50' : 'text-slate-700 hover:text-slate-900 hover:bg-slate-100'
            }`}
          >
            All Courses
          </Link>

          <Link
            href="/faculty"
            className={`px-3 py-2 rounded-lg text-sm font-medium transition-colors ${
              pathname.startsWith('/faculty') ? 'text-royal-700 bg-royal-50' : 'text-slate-700 hover:text-slate-900 hover:bg-slate-100'
            }`}
          >
            Faculty
          </Link>

          {user?.role === 'ADMIN' && (
            <Link
              href="/admin"
              className={`flex items-center gap-1.5 px-3 py-2 rounded-lg text-sm font-medium transition-colors ${
                pathname.startsWith('/admin')
                  ? 'text-royal-700 bg-royal-50'
                  : 'text-slate-800 hover:bg-slate-100'
              }`}
            >
              <ShieldCheck className="w-4 h-4 text-royal-600" />
              Admin Portal
            </Link>
          )}
        </nav>

        {/* Compact Search (Desktop xl) */}
        <form onSubmit={handleQuickSearch} className="hidden xl:flex items-center relative w-64">
          <Search className="w-4 h-4 text-slate-400 absolute left-3 pointer-events-none" />
          <input
            type="text"
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            placeholder="Search CA, FR, Faculty..."
            className="w-full pl-9 pr-3 py-1.5 text-sm bg-slate-100 text-slate-900 placeholder:text-slate-400 border border-transparent focus:border-royal-500 focus:bg-white rounded-lg outline-none transition-all"
          />
        </form>

        {/* Right Actions */}
        <div className="flex items-center gap-2 sm:gap-3">
          <Link
            href="/cart"
            className="relative p-2 rounded-lg text-slate-700 hover:text-slate-900 hover:bg-slate-100 transition-colors"
            aria-label="Shopping Cart"
          >
            <ShoppingCart className="w-5 h-5" />
            {count > 0 && (
              <span className="absolute -top-0.5 -right-0.5 min-w-[18px] h-[18px] px-1 rounded-full bg-royal-600 text-white text-[10px] font-semibold flex items-center justify-center">
                {count}
              </span>
            )}
          </Link>

          {user ? (
            <div className="hidden sm:flex items-center gap-2">
              <Link
                href={user.role === 'ADMIN' ? '/admin' : '/student/dashboard'}
                className="flex items-center gap-2 px-3 py-1.5 rounded-lg bg-navy-900 text-white text-sm font-medium hover:bg-navy-800 transition-colors"
              >
                <LayoutDashboard className="w-4 h-4 text-royal-300" />
                <span>{user.role === 'ADMIN' ? 'Admin' : 'Dashboard'}</span>
              </Link>
              <button
                type="button"
                onClick={() => {
                  logout();
                  router.push('/');
                }}
                className="p-2 rounded-lg text-slate-600 hover:text-rose-600 hover:bg-rose-50 transition-colors"
                title="Sign Out"
              >
                <LogOut className="w-4 h-4" />
              </button>
            </div>
          ) : (
            <div className="hidden sm:flex items-center gap-2">
              <Link
                href="/login"
                className="px-3.5 py-2 rounded-lg text-sm font-medium text-slate-800 hover:bg-slate-100 transition-colors"
              >
                Login
              </Link>
              <Link
                href="/register"
                className="px-4 py-2 rounded-lg text-sm font-medium bg-royal-700 text-white hover:bg-royal-800 shadow-sm transition-colors"
              >
                Register
              </Link>
            </div>
          )}

          {/* Mobile Menu Toggle */}
          <button
            type="button"
            onClick={() => setMobileOpen(!mobileOpen)}
            className="lg:hidden p-2 rounded-lg text-slate-700 hover:bg-slate-100"
            aria-label="Toggle Menu"
          >
            {mobileOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
          </button>
        </div>
      </div>

      {/* Mobile Drawer */}
      {mobileOpen && (
        <div className="lg:hidden border-t border-slate-200 bg-white px-4 py-4 space-y-4">
          <form onSubmit={handleQuickSearch} className="relative">
            <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              placeholder="Search lectures, subjects, faculty..."
              className="w-full pl-9 pr-3 py-2 text-sm bg-slate-100 text-slate-900 placeholder:text-slate-400 rounded-lg border border-slate-200 focus:border-royal-600 outline-none"
            />
          </form>

          <div className="grid grid-cols-2 gap-2">
            {CATEGORIES.map((c) => (
              <Link
                key={c.code}
                href={c.href}
                onClick={() => setMobileOpen(false)}
                className="px-3 py-2 rounded-lg bg-slate-50 border border-slate-200 text-sm font-medium text-slate-900 flex items-center justify-between"
              >
                <span>{c.code}</span>
                <span className="text-xs text-royal-700">Explore →</span>
              </Link>
            ))}
          </div>

          <div className="flex flex-col space-y-1">
            <Link
              href="/courses"
              onClick={() => setMobileOpen(false)}
              className="px-3 py-2 rounded-lg text-sm font-medium text-slate-700 hover:bg-slate-100"
            >
              All Courses Catalog
            </Link>
            <Link
              href="/faculty"
              onClick={() => setMobileOpen(false)}
              className="px-3 py-2 rounded-lg text-sm font-medium text-slate-700 hover:bg-slate-100"
            >
              Featured Faculty
            </Link>
            <Link
              href="/admin"
              onClick={() => setMobileOpen(false)}
              className="px-3 py-2 rounded-lg text-sm font-medium text-slate-700 hover:bg-slate-100"
            >
              Admin Portal
            </Link>
          </div>

          <div className="pt-2 border-t border-slate-200 flex items-center gap-2">
            {user ? (
              <>
                <Link
                  href="/student/dashboard"
                  onClick={() => setMobileOpen(false)}
                  className="flex-1 flex items-center justify-center gap-2 px-4 py-2.5 rounded-lg bg-navy-900 text-white text-sm font-medium"
                >
                  <User className="w-4 h-4" />
                  My Dashboard
                </Link>
                <button
                  type="button"
                  onClick={() => {
                    logout();
                    setMobileOpen(false);
                    router.push('/');
                  }}
                  className="px-4 py-2.5 rounded-lg border border-slate-300 text-sm font-medium text-slate-700"
                >
                  Sign Out
                </button>
              </>
            ) : (
              <>
                <Link
                  href="/login"
                  onClick={() => setMobileOpen(false)}
                  className="flex-1 text-center px-4 py-2.5 rounded-lg border border-slate-300 text-sm font-medium text-slate-800"
                >
                  Login
                </Link>
                <Link
                  href="/register"
                  onClick={() => setMobileOpen(false)}
                  className="flex-1 text-center px-4 py-2.5 rounded-lg bg-royal-700 text-white text-sm font-medium"
                >
                  Register
                </Link>
              </>
            )}
          </div>
        </div>
      )}
    </header>
  );
}
