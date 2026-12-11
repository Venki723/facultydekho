'use client';

import React, { useEffect, useState } from 'react';
import { Save } from 'lucide-react';
import { api } from '@/lib/api';
import { useAuth } from '@/context/AuthContext';
import { useToast } from '@/context/ToastContext';
import { StudentShell } from '@/components/StudentShell';

export default function StudentProfilePage() {
  const { user, refreshUser } = useAuth();
  const { showToast } = useToast();

  const [form, setForm] = useState({
    name: '',
    phone: '',
    city: '',
    state: '',
    targetCourse: 'CA',
    attemptYear: 'Nov 2026',
  });
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    if (user) {
      setForm({
        name: user.name || '',
        phone: user.studentProfile?.phone || '',
        city: user.studentProfile?.city || '',
        state: user.studentProfile?.state || '',
        targetCourse: user.studentProfile?.targetCourse || 'CA',
        attemptYear: user.studentProfile?.attemptYear || 'Nov 2026',
      });
    }
  }, [user]);

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    try {
      await api.updateProfile(form);
      await refreshUser();
      showToast('Profile updated successfully', 'success');
    } catch (err) {
      showToast(err instanceof Error ? err.message : 'Unable to save profile', 'error');
    } finally {
      setSaving(false);
    }
  };

  return (
    <StudentShell
      title="Profile Management"
      subtitle="Keep your contact details, city, and target exam attempt up to date."
    >
      <form
        onSubmit={handleSave}
        className="w-full bg-white rounded-3xl border border-slate-200 p-6 sm:p-8 shadow-card space-y-5"
      >
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div>
            <label className="block text-xs font-semibold text-slate-600 uppercase tracking-wider mb-1.5">
              Full Name
            </label>
            <input
              type="text"
              required
              value={form.name}
              onChange={(e) => setForm({ ...form, name: e.target.value })}
              className="w-full px-4 py-2.5 rounded-xl bg-white border border-slate-200 text-slate-900 text-sm outline-none focus:border-royal-600"
            />
          </div>
          <div>
            <label className="block text-xs font-semibold text-slate-600 uppercase tracking-wider mb-1.5">
              Email Address
            </label>
            <input
              type="email"
              disabled
              value={user?.email || ''}
              className="w-full px-4 py-2.5 rounded-xl border border-slate-200 bg-slate-100 text-slate-500 text-sm"
            />
          </div>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
          <div>
            <label className="block text-xs font-semibold text-slate-600 uppercase tracking-wider mb-1.5">
              Phone Number
            </label>
            <input
              type="tel"
              value={form.phone}
              onChange={(e) => setForm({ ...form, phone: e.target.value })}
              className="w-full px-4 py-2.5 rounded-xl bg-white border border-slate-200 text-slate-900 text-sm outline-none focus:border-royal-600"
            />
          </div>
          <div>
            <label className="block text-xs font-semibold text-slate-600 uppercase tracking-wider mb-1.5">
              City
            </label>
            <input
              type="text"
              value={form.city}
              onChange={(e) => setForm({ ...form, city: e.target.value })}
              className="w-full px-4 py-2.5 rounded-xl bg-white border border-slate-200 text-slate-900 text-sm outline-none focus:border-royal-600"
            />
          </div>
          <div>
            <label className="block text-xs font-semibold text-slate-600 uppercase tracking-wider mb-1.5">
              State
            </label>
            <input
              type="text"
              value={form.state}
              onChange={(e) => setForm({ ...form, state: e.target.value })}
              className="w-full px-4 py-2.5 rounded-xl bg-white border border-slate-200 text-slate-900 text-sm outline-none focus:border-royal-600"
            />
          </div>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div>
            <label className="block text-xs font-semibold text-slate-600 uppercase tracking-wider mb-1.5">
              Target Course
            </label>
            <select
              value={form.targetCourse}
              onChange={(e) => setForm({ ...form, targetCourse: e.target.value })}
              className="w-full px-4 py-2.5 rounded-xl border border-slate-200 text-sm bg-white text-slate-900 outline-none focus:border-royal-600"
            >
              <option value="CA">CA (Chartered Accountancy)</option>
              <option value="CS">CS (Company Secretary)</option>
              <option value="CMA">CMA (Cost &amp; Management Accountancy)</option>
              <option value="CFA">CFA (Chartered Financial Analyst)</option>
            </select>
          </div>
          <div>
            <label className="block text-xs font-semibold text-slate-600 uppercase tracking-wider mb-1.5">
              Target Attempt
            </label>
            <input
              type="text"
              value={form.attemptYear}
              onChange={(e) => setForm({ ...form, attemptYear: e.target.value })}
              placeholder="Nov 2026"
              className="w-full px-4 py-2.5 rounded-xl bg-white border border-slate-200 text-slate-900 text-sm outline-none focus:border-royal-600"
            />
          </div>
        </div>

        <button
          type="submit"
          disabled={saving}
          className="px-6 py-3 rounded-xl bg-royal-700 hover:bg-royal-800 text-white font-semibold text-sm inline-flex items-center gap-2 shadow-sm disabled:opacity-60"
        >
          <Save className="w-4 h-4" />
          {saving ? 'Saving Changes...' : 'Save Profile'}
        </button>
      </form>
    </StudentShell>
  );
}
