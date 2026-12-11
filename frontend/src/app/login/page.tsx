'use client';

import React, { Suspense, useState } from 'react';
import Link from 'next/link';
import { useRouter, useSearchParams } from 'next/navigation';
import { AlertCircle, GraduationCap, Lock, Mail, ArrowRight } from 'lucide-react';
import { useAuth } from '@/context/AuthContext';
import { useToast } from '@/context/ToastContext';

function LoginForm() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const redirect = searchParams.get('redirect');
  const { login } = useAuth();
  const { showToast } = useToast();

  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  const submitLogin = async (targetEmail: string, targetPassword: string) => {
    setLoading(true);
    setError('');
    try {
      const user = await login(targetEmail, targetPassword);
      showToast(`Welcome back, ${user.name}!`, 'success');
      if (redirect) router.push(redirect);
      else if (user.role === 'ADMIN') router.push('/admin');
      else router.push('/student/dashboard');
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Login failed');
    } finally {
      setLoading(false);
    }
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    submitLogin(email, password);
  };

  return (
    <div className="min-h-[82vh] bg-slate-50 flex items-center justify-center px-4 py-12">
      <div className="max-w-md w-full bg-white rounded-3xl border border-slate-200 shadow-card p-7 sm:p-9 space-y-6">
        <div className="text-center">
          <div className="w-12 h-12 rounded-2xl bg-navy-900 text-white flex items-center justify-center mx-auto mb-3 shadow-sm">
            <GraduationCap className="w-6 h-6" />
          </div>
          <h1 className="text-2xl font-bold text-slate-900">Sign in to FacultyDekho</h1>
          <p className="text-sm text-slate-500 mt-1">
            Access your student dashboard, order receipts &amp; purchased lectures.
          </p>
        </div>

        {error && (
          <div className="rounded-xl bg-rose-50 border border-rose-200 p-3 text-xs text-rose-800 flex items-center gap-2">
            <AlertCircle className="w-4 h-4 shrink-0" />
            <span>{error}</span>
          </div>
        )}

        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label className="block text-xs font-semibold text-slate-600 uppercase tracking-wider mb-1.5">
              Email Address
            </label>
            <div className="relative">
              <Mail className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
              <input
                type="email"
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="you@example.com"
                className="w-full pl-10 pr-4 py-3 rounded-xl bg-white border border-slate-200 text-slate-900 placeholder:text-slate-400 text-sm outline-none focus:border-royal-600"
              />
            </div>
          </div>

          <div>
            <div className="flex items-center justify-between mb-1.5">
              <label className="text-xs font-semibold text-slate-600 uppercase tracking-wider">
                Password
              </label>
              <Link href="/forgot-password" className="text-xs font-medium text-royal-700 hover:underline">
                Forgot password?
              </Link>
            </div>
            <div className="relative">
              <Lock className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
              <input
                type="password"
                required
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="••••••••"
                className="w-full pl-10 pr-4 py-3 rounded-xl bg-white border border-slate-200 text-slate-900 placeholder:text-slate-400 text-sm outline-none focus:border-royal-600"
              />
            </div>
          </div>

          <button
            type="submit"
            disabled={loading}
            className="w-full py-3.5 rounded-xl bg-royal-700 hover:bg-royal-800 text-white font-semibold text-sm flex items-center justify-center gap-2 shadow-sm disabled:opacity-60 transition-colors"
          >
            {loading ? 'Signing in...' : 'Sign In'}
            <ArrowRight className="w-4 h-4" />
          </button>
        </form>

        {/* Quick Demo Credentials for Client Presentation */}
        <div className="rounded-2xl bg-slate-50 border border-slate-200 p-4 space-y-2.5">
          <p className="text-[11px] font-semibold uppercase tracking-wider text-slate-500">
            Demo Credentials (1-Click Sign In)
          </p>
          <div className="grid grid-cols-2 gap-2">
            <button
              type="button"
              disabled={loading}
              onClick={() => {
                setEmail('student@facultydekho.com');
                setPassword('Student@123');
                submitLogin('student@facultydekho.com', 'Student@123');
              }}
              className="px-3 py-2 rounded-xl bg-white border border-slate-200 hover:border-royal-400 text-xs font-semibold text-slate-800 transition-colors"
            >
              Demo Student
            </button>
            <button
              type="button"
              disabled={loading}
              onClick={() => {
                setEmail('admin@facultydekho.com');
                setPassword('Admin@123');
                submitLogin('admin@facultydekho.com', 'Admin@123');
              }}
              className="px-3 py-2 rounded-xl bg-navy-900 hover:bg-navy-800 text-xs font-semibold text-white transition-colors"
            >
              Demo Admin
            </button>
          </div>
        </div>

        <p className="text-center text-sm text-slate-600">
          New to FacultyDekho?{' '}
          <Link href="/register" className="font-semibold text-royal-700 hover:underline">
            Create Student Account
          </Link>
        </p>
      </div>
    </div>
  );
}

export default function LoginPage() {
  return (
    <Suspense fallback={<div className="p-12 text-center text-sm text-slate-500">Loading...</div>}>
      <LoginForm />
    </Suspense>
  );
}
