'use client';

import React, { useCallback, useEffect, useState } from 'react';
import Link from 'next/link';
import {
  BookOpen,
  CheckCircle2,
  Edit3,
  FolderKanban,
  GraduationCap,
  IndianRupee,
  LayoutDashboard,
  Plus,
  ReceiptIndianRupee,
  Search,
  ShieldCheck,
  Trash2,
  Users,
  X,
} from 'lucide-react';
import { api } from '@/lib/api';
import { formatDate, formatINR } from '@/lib/format';
import { AdminOverviewData, Category, Faculty, Lecture, Order, OrderStatus } from '@/lib/types';
import { useAuth } from '@/context/AuthContext';
import { useToast } from '@/context/ToastContext';

type AdminTab = 'overview' | 'faculty' | 'lectures' | 'categories' | 'students' | 'orders';

export default function AdminDashboardPage() {
  const { user, loading: authLoading, login } = useAuth();
  const { showToast } = useToast();

  const [tab, setTab] = useState<AdminTab>('overview');
  const [loading, setLoading] = useState(true);

  const [overview, setOverview] = useState<AdminOverviewData | null>(null);
  const [facultyList, setFacultyList] = useState<Faculty[]>([]);
  const [lectures, setLectures] = useState<Lecture[]>([]);
  const [categories, setCategories] = useState<Category[]>([]);
  const [students, setStudents] = useState<any[]>([]);
  const [orders, setOrders] = useState<Order[]>([]);

  // Search & Filter states
  const [facultySearch, setFacultySearch] = useState('');
  const [lectureSearch, setLectureSearch] = useState('');
  const [lectureCatFilter, setLectureCatFilter] = useState('ALL');
  const [studentSearch, setStudentSearch] = useState('');
  const [studentCourseFilter, setStudentCourseFilter] = useState('ALL');
  const [orderSearch, setOrderSearch] = useState('');
  const [orderStatusFilter, setOrderStatusFilter] = useState('ALL');

  // Modals
  const [facultyModal, setFacultyModal] = useState<{ open: boolean; editing: Faculty | null }>({
    open: false,
    editing: null,
  });
  const [facultyForm, setFacultyForm] = useState({
    name: '',
    designation: '',
    qualifications: '',
    subjects: '',
    bio: '',
    experienceYears: 10,
    rating: 4.8,
    photoUrl: '/images/faculty/faculty-1.svg',
    featured: true,
  });

  const [lectureModal, setLectureModal] = useState<{ open: boolean; editing: Lecture | null }>({
    open: false,
    editing: null,
  });
  const [lectureForm, setLectureForm] = useState({
    title: '',
    description: '',
    subject: '',
    level: 'CA Final',
    durationHours: 140,
    validityMonths: 12,
    price: 8999,
    mrp: 11999,
    categoryId: '',
    facultyId: '',
    thumbnailUrl: '/images/lectures/ca-fr.svg',
    isFeatured: false,
    isLatest: true,
  });

  const [categoryModal, setCategoryModal] = useState<{ open: boolean; editing: Category | null }>({
    open: false,
    editing: null,
  });
  const [categoryForm, setCategoryForm] = useState({
    name: '',
    code: '',
    slug: '',
    tagline: '',
    description: '',
    displayOrder: 5,
    isActive: true,
  });

  const loadAll = useCallback(async () => {
    setLoading(true);
    try {
      const [ov, fac, lecs, cats, studs, ords] = await Promise.all([
        api.getAdminOverview(),
        api.adminListFaculty(),
        api.adminListLectures(),
        api.adminListCategories(),
        api.adminListStudents(),
        api.adminListOrders(),
      ]);
      setOverview(ov);
      setFacultyList(fac);
      setLectures(lecs);
      setCategories(cats);
      setStudents(studs);
      setOrders(ords);
    } catch (err) {
      showToast(err instanceof Error ? err.message : 'Failed to load admin data', 'error');
    } finally {
      setLoading(false);
    }
  }, [showToast]);

  useEffect(() => {
    if (user?.role === 'ADMIN') {
      loadAll();
    } else if (!authLoading) {
      setLoading(false);
    }
  }, [user, authLoading, loadAll]);

  // Auth Gate
  if (authLoading) {
    return (
      <div className="w-full px-4 sm:px-8 lg:px-12 py-12">
        <div className="h-72 rounded-3xl bg-white border border-slate-200 animate-pulse" />
      </div>
    );
  }

  if (!user || user.role !== 'ADMIN') {
    return (
      <div className="min-h-[75vh] bg-slate-50 flex items-center justify-center px-4 py-14">
        <div className="max-w-md w-full bg-white rounded-3xl border border-slate-200 p-8 text-center shadow-card space-y-4">
          <div className="w-14 h-14 rounded-2xl bg-navy-900 text-white flex items-center justify-center mx-auto">
            <ShieldCheck className="w-7 h-7 text-sky-300" />
          </div>
          <h1 className="text-2xl font-bold text-slate-900">Admin Portal Access</h1>
          <p className="text-sm text-slate-600">
            {user
              ? `Signed in as ${user.email} (${user.role}). Administrator privileges are required.`
              : 'Sign in with an administrator account to manage faculty, lectures, pricing, students, and orders.'}
          </p>
          <div className="flex flex-col gap-2.5 pt-2">
            <button
              type="button"
              onClick={async () => {
                try {
                  await login('admin@facultydekho.com', 'Admin@123');
                  showToast('Signed in as FacultyDekho Admin', 'success');
                } catch (err) {
                  showToast(err instanceof Error ? err.message : 'Admin login failed', 'error');
                }
              }}
              className="w-full py-3 rounded-xl bg-navy-900 hover:bg-navy-800 text-white font-semibold text-sm"
            >
              Sign in as Demo Admin (admin@facultydekho.com)
            </button>
            <Link
              href="/login"
              className="w-full py-2.5 rounded-xl border border-slate-200 text-slate-700 font-medium text-sm hover:bg-slate-50"
            >
              Go to Login Page
            </Link>
          </div>
        </div>
      </div>
    );
  }

  // Modal helpers
  const openAddFaculty = () => {
    setFacultyForm({
      name: '',
      designation: '',
      qualifications: '',
      subjects: '',
      bio: '',
      experienceYears: 10,
      rating: 4.8,
      photoUrl: '/images/faculty/faculty-1.svg',
      featured: true,
    });
    setFacultyModal({ open: true, editing: null });
  };

  const openEditFaculty = (f: Faculty) => {
    setFacultyForm({
      name: f.name,
      designation: f.designation,
      qualifications: f.qualifications,
      subjects: f.subjects,
      bio: f.bio,
      experienceYears: f.experienceYears,
      rating: f.rating,
      photoUrl: f.photoUrl,
      featured: f.featured,
    });
    setFacultyModal({ open: true, editing: f });
  };

  const saveFaculty = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      if (facultyModal.editing) {
        await api.adminUpdateFaculty(facultyModal.editing.id, facultyForm);
        showToast('Faculty updated', 'success');
      } else {
        await api.adminCreateFaculty(facultyForm);
        showToast('Faculty added', 'success');
      }
      setFacultyModal({ open: false, editing: null });
      loadAll();
    } catch (err) {
      showToast(err instanceof Error ? err.message : 'Failed to save faculty', 'error');
    }
  };

  const deleteFaculty = async (id: string) => {
    try {
      await api.adminDeleteFaculty(id);
      showToast('Faculty removed', 'success');
      loadAll();
    } catch (err) {
      showToast(err instanceof Error ? err.message : 'Unable to delete faculty', 'error');
    }
  };

  const openAddLecture = () => {
    setLectureForm({
      title: '',
      description: '',
      subject: '',
      level: 'CA Final',
      durationHours: 140,
      validityMonths: 12,
      price: 8999,
      mrp: 11999,
      categoryId: categories[0]?.id || '',
      facultyId: facultyList[0]?.id || '',
      thumbnailUrl: '/images/lectures/ca-fr.svg',
      isFeatured: false,
      isLatest: true,
    });
    setLectureModal({ open: true, editing: null });
  };

  const openEditLecture = (l: Lecture) => {
    setLectureForm({
      title: l.title,
      description: l.description,
      subject: l.subject,
      level: l.level,
      durationHours: l.durationHours,
      validityMonths: l.validityMonths,
      price: l.price,
      mrp: l.mrp,
      categoryId: l.categoryId,
      facultyId: l.facultyId,
      thumbnailUrl: l.thumbnailUrl,
      isFeatured: l.isFeatured,
      isLatest: l.isLatest,
    });
    setLectureModal({ open: true, editing: l });
  };

  const saveLecture = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      const payload = {
        ...lectureForm,
        price: Number(lectureForm.price),
        mrp: Number(lectureForm.mrp),
        durationHours: Number(lectureForm.durationHours),
        validityMonths: Number(lectureForm.validityMonths),
      };
      if (lectureModal.editing) {
        await api.adminUpdateLecture(lectureModal.editing.id, payload);
        showToast('Lecture & pricing updated', 'success');
      } else {
        await api.adminCreateLecture(payload);
        showToast('Lecture created', 'success');
      }
      setLectureModal({ open: false, editing: null });
      loadAll();
    } catch (err) {
      showToast(err instanceof Error ? err.message : 'Failed to save lecture', 'error');
    }
  };

  const deleteLecture = async (id: string) => {
    try {
      await api.adminDeleteLecture(id);
      showToast('Lecture removed', 'success');
      loadAll();
    } catch (err) {
      showToast(err instanceof Error ? err.message : 'Unable to delete lecture', 'error');
    }
  };

  const openAddCategory = () => {
    setCategoryForm({
      name: '',
      code: '',
      slug: '',
      tagline: '',
      description: '',
      displayOrder: categories.length + 1,
      isActive: true,
    });
    setCategoryModal({ open: true, editing: null });
  };

  const openEditCategory = (c: Category) => {
    setCategoryForm({
      name: c.name,
      code: c.code,
      slug: c.slug,
      tagline: c.tagline || '',
      description: c.description,
      displayOrder: c.displayOrder,
      isActive: c.isActive,
    });
    setCategoryModal({ open: true, editing: c });
  };

  const saveCategory = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      if (categoryModal.editing) {
        await api.adminUpdateCategory(categoryModal.editing.id, categoryForm);
        showToast('Category updated', 'success');
      } else {
        await api.adminCreateCategory(categoryForm);
        showToast('Category created', 'success');
      }
      setCategoryModal({ open: false, editing: null });
      loadAll();
    } catch (err) {
      showToast(err instanceof Error ? err.message : 'Failed to save category', 'error');
    }
  };

  const handleVerifyOrder = async (orderId: string, status: OrderStatus) => {
    try {
      await api.adminVerifyOrderPayment(orderId, status);
      showToast(`Order marked ${status}`, 'success');
      loadAll();
    } catch (err) {
      showToast(err instanceof Error ? err.message : 'Failed to update payment status', 'error');
    }
  };

  // Filtered Lists
  const filteredFaculty = facultyList.filter((f) => {
    if (!facultySearch.trim()) return true;
    const q = facultySearch.toLowerCase();
    return (
      f.name.toLowerCase().includes(q) ||
      f.subjects.toLowerCase().includes(q) ||
      f.qualifications.toLowerCase().includes(q)
    );
  });

  const filteredLectures = lectures.filter((l) => {
    if (lectureCatFilter !== 'ALL' && l.category?.code !== lectureCatFilter) return false;
    if (!lectureSearch.trim()) return true;
    const q = lectureSearch.toLowerCase();
    return (
      l.title.toLowerCase().includes(q) ||
      l.subject.toLowerCase().includes(q) ||
      l.faculty?.name.toLowerCase().includes(q)
    );
  });

  const filteredStudents = students.filter((s) => {
    if (studentCourseFilter !== 'ALL' && s.studentProfile?.targetCourse !== studentCourseFilter)
      return false;
    if (!studentSearch.trim()) return true;
    const q = studentSearch.toLowerCase();
    return (
      s.name.toLowerCase().includes(q) ||
      s.email.toLowerCase().includes(q) ||
      (s.studentProfile?.city || '').toLowerCase().includes(q)
    );
  });

  const filteredOrders = orders.filter((o) => {
    if (orderStatusFilter !== 'ALL' && o.status !== orderStatusFilter) return false;
    if (!orderSearch.trim()) return true;
    const q = orderSearch.toLowerCase();
    return (
      o.orderNumber.toLowerCase().includes(q) ||
      (o.billingName || '').toLowerCase().includes(q) ||
      (o.billingEmail || '').toLowerCase().includes(q) ||
      (o.razorpayOrderId || '').toLowerCase().includes(q)
    );
  });

  const TABS: { id: AdminTab; label: string; icon: React.ComponentType<{ className?: string }> }[] = [
    { id: 'overview', label: 'Overview', icon: LayoutDashboard },
    { id: 'faculty', label: `Faculty (${facultyList.length})`, icon: GraduationCap },
    { id: 'lectures', label: `Lectures & Pricing (${lectures.length})`, icon: BookOpen },
    { id: 'categories', label: `Categories (${categories.length})`, icon: FolderKanban },
    { id: 'students', label: `Students (${students.length})`, icon: Users },
    { id: 'orders', label: `Orders & Payments (${orders.length})`, icon: ReceiptIndianRupee },
  ];

  return (
    <div className="min-h-screen bg-slate-50 pb-16">
      {/* Admin Header */}
      <div className="bg-navy-950 text-white py-8 border-b border-navy-800">
        <div className="w-full px-4 sm:px-8 lg:px-12 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div>
            <span className="inline-flex items-center gap-1.5 text-xs font-semibold uppercase tracking-widest text-sky-300">
              <ShieldCheck className="w-4 h-4" />
              FacultyDekho Control Center
            </span>
            <h1 className="text-2xl sm:text-3xl font-bold mt-1">Admin Dashboard</h1>
          </div>
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={openAddFaculty}
              className="px-4 py-2 rounded-xl bg-white/10 hover:bg-white/15 text-xs font-semibold flex items-center gap-1.5"
            >
              <Plus className="w-4 h-4" />
              Add Faculty
            </button>
            <button
              type="button"
              onClick={openAddLecture}
              className="px-4 py-2 rounded-xl bg-royal-600 hover:bg-royal-500 text-xs font-semibold flex items-center gap-1.5"
            >
              <Plus className="w-4 h-4" />
              Add Lecture
            </button>
          </div>
        </div>
      </div>

      <div className="w-full px-4 sm:px-8 lg:px-12 py-8">
        {/* Tabs */}
        <div className="flex flex-wrap gap-2 mb-8">
          {TABS.map((t) => {
            const Icon = t.icon;
            return (
              <button
                key={t.id}
                type="button"
                onClick={() => setTab(t.id)}
                className={`inline-flex items-center gap-2 px-4 py-2.5 rounded-xl text-xs sm:text-sm font-medium border transition-all whitespace-nowrap ${
                  tab === t.id
                    ? 'bg-navy-900 text-white border-navy-900 shadow-sm'
                    : 'bg-white text-slate-700 border-slate-200 hover:border-royal-300'
                }`}
              >
                <Icon className="w-4 h-4" />
                {t.label}
              </button>
            );
          })}
        </div>

        {loading ? (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-4">
            {[1, 2, 3, 4, 5].map((n) => (
              <div key={n} className="h-28 rounded-2xl bg-white border border-slate-200 animate-pulse" />
            ))}
          </div>
        ) : (
          <>
            {/* OVERVIEW TAB */}
            {tab === 'overview' && overview && (
              <div className="space-y-8">
                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-4">
                  <div className="bg-white rounded-2xl border border-slate-200 p-5 shadow-card">
                    <div className="flex justify-between text-xs font-semibold uppercase text-slate-500">
                      <span>Total Students</span>
                      <Users className="w-4 h-4 text-royal-700" />
                    </div>
                    <div className="text-3xl font-bold text-slate-900 mt-2">
                      {overview.totalStudents}
                    </div>
                  </div>
                  <div className="bg-white rounded-2xl border border-slate-200 p-5 shadow-card">
                    <div className="flex justify-between text-xs font-semibold uppercase text-slate-500">
                      <span>Total Faculty</span>
                      <GraduationCap className="w-4 h-4 text-royal-700" />
                    </div>
                    <div className="text-3xl font-bold text-slate-900 mt-2">
                      {overview.totalFaculty}
                    </div>
                  </div>
                  <div className="bg-white rounded-2xl border border-slate-200 p-5 shadow-card">
                    <div className="flex justify-between text-xs font-semibold uppercase text-slate-500">
                      <span>Total Lectures</span>
                      <BookOpen className="w-4 h-4 text-royal-700" />
                    </div>
                    <div className="text-3xl font-bold text-slate-900 mt-2">
                      {overview.totalLectures}
                    </div>
                  </div>
                  <div className="bg-white rounded-2xl border border-slate-200 p-5 shadow-card">
                    <div className="flex justify-between text-xs font-semibold uppercase text-slate-500">
                      <span>Total Orders</span>
                      <ReceiptIndianRupee className="w-4 h-4 text-royal-700" />
                    </div>
                    <div className="text-3xl font-bold text-slate-900 mt-2">
                      {overview.totalOrders}
                    </div>
                    <p className="text-[11px] text-amber-600 font-medium mt-0.5">
                      {overview.pendingOrdersCount} pending verification
                    </p>
                  </div>
                  <div className="bg-navy-900 text-white rounded-2xl p-5 shadow-card">
                    <div className="flex justify-between text-xs font-semibold uppercase text-sky-300">
                      <span>Total Revenue</span>
                      <IndianRupee className="w-4 h-4 text-emerald-400" />
                    </div>
                    <div className="text-2xl font-bold mt-2">
                      {formatINR(overview.totalRevenue)}
                    </div>
                    <p className="text-[11px] text-slate-300 mt-0.5">
                      From {overview.paidOrdersCount} verified orders
                    </p>
                  </div>
                </div>

                {/* Recent Orders Snapshot */}
                <div className="bg-white rounded-3xl border border-slate-200 shadow-card overflow-hidden">
                  <div className="px-6 py-4 border-b border-slate-100 flex items-center justify-between">
                    <h2 className="font-bold text-slate-900">Recent Marketplace Orders</h2>
                    <button
                      type="button"
                      onClick={() => setTab('orders')}
                      className="text-xs font-semibold text-royal-700 hover:underline whitespace-nowrap"
                    >
                      Manage All Orders →
                    </button>
                  </div>
                  <div className="overflow-x-auto">
                    <table className="w-full text-left text-sm">
                      <thead className="bg-slate-50 text-xs font-semibold uppercase text-slate-500 border-b border-slate-200">
                        <tr>
                          <th className="px-6 py-3">Order #</th>
                          <th className="px-6 py-3">Student</th>
                          <th className="px-6 py-3">Amount</th>
                          <th className="px-6 py-3">Status</th>
                          <th className="px-6 py-3 text-right">Quick Verify</th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-slate-100">
                        {overview.recentOrders.map((ord) => (
                          <tr key={ord.id} className="hover:bg-slate-50/70">
                            <td className="px-6 py-3.5 font-mono text-xs font-semibold text-slate-900 whitespace-nowrap">
                              {ord.orderNumber}
                            </td>
                            <td className="px-6 py-3.5">
                              <div className="font-medium text-slate-900">{ord.billingName || ord.user?.name}</div>
                              <div className="text-xs text-slate-500">{ord.billingEmail || ord.user?.email}</div>
                            </td>
                            <td className="px-6 py-3.5 font-semibold text-slate-900 whitespace-nowrap">{formatINR(ord.totalAmount)}</td>
                            <td className="px-6 py-3.5 whitespace-nowrap">
                              <span
                                className={`px-2.5 py-0.5 rounded-full text-xs font-semibold ${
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
                            <td className="px-6 py-3.5 text-right whitespace-nowrap">
                              {ord.status !== 'PAID' ? (
                                <button
                                  type="button"
                                  onClick={() => handleVerifyOrder(ord.id, 'PAID')}
                                  className="inline-flex items-center whitespace-nowrap px-3 py-1 rounded-lg bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-semibold"
                                >
                                  Verify Paid
                                </button>
                              ) : (
                                <span className="text-xs text-emerald-700 font-medium">Verified</span>
                              )}
                            </td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                </div>
              </div>
            )}

            {/* FACULTY CRUD TAB */}
            {tab === 'faculty' && (
              <div className="space-y-5">
                <div className="flex flex-col sm:flex-row gap-3 justify-between">
                  <div className="relative sm:w-80">
                    <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
                    <input
                      type="text"
                      value={facultySearch}
                      onChange={(e) => setFacultySearch(e.target.value)}
                      placeholder="Search faculty by name, subject..."
                      className="w-full pl-10 pr-4 py-2.5 rounded-xl bg-white border border-slate-200 text-slate-900 placeholder:text-slate-400 text-sm outline-none focus:border-royal-600"
                    />
                  </div>
                  <button
                    type="button"
                    onClick={openAddFaculty}
                    className="px-4 py-2.5 rounded-xl bg-royal-700 text-white text-sm font-semibold flex items-center justify-center gap-2"
                  >
                    <Plus className="w-4 h-4" />
                    Add New Faculty
                  </button>
                </div>

                <div className="bg-white rounded-3xl border border-slate-200 shadow-card overflow-hidden">
                  <div className="overflow-x-auto">
                    <table className="w-full text-left text-sm">
                      <thead className="bg-slate-50 text-xs font-semibold uppercase text-slate-500 border-b border-slate-200">
                        <tr>
                          <th className="px-6 py-3.5">Faculty</th>
                          <th className="px-6 py-3.5">Qualifications</th>
                          <th className="px-6 py-3.5">Subjects</th>
                          <th className="px-6 py-3.5">Batches</th>
                          <th className="px-6 py-3.5 text-right">Actions</th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-slate-100">
                        {filteredFaculty.map((f) => (
                          <tr key={f.id} className="hover:bg-slate-50/70">
                            <td className="px-6 py-4">
                              <div className="flex items-center gap-3">
                                <img
                                  src={f.photoUrl}
                                  alt={f.name}
                                  className="w-10 h-10 rounded-xl object-cover border border-slate-200"
                                />
                                <div>
                                  <div className="font-semibold text-slate-900">{f.name}</div>
                                  <div className="text-xs text-slate-500">{f.experienceYears} yrs exp • ★ {f.rating}</div>
                                </div>
                              </div>
                            </td>
                            <td className="px-6 py-4 text-xs text-slate-700">{f.qualifications}</td>
                            <td className="px-6 py-4 text-xs text-slate-600">{f.subjects}</td>
                            <td className="px-6 py-4 font-semibold text-slate-900">{f._count?.lectures ?? 0}</td>
                            <td className="px-6 py-4 text-right whitespace-nowrap">
                              <div className="inline-flex items-center gap-1.5">
                                <button
                                  type="button"
                                  onClick={() => openEditFaculty(f)}
                                  className="p-2 rounded-lg text-royal-700 hover:bg-royal-50"
                                  title="Edit Faculty"
                                >
                                  <Edit3 className="w-4 h-4" />
                                </button>
                                <button
                                  type="button"
                                  onClick={() => deleteFaculty(f.id)}
                                  className="p-2 rounded-lg text-rose-600 hover:bg-rose-50"
                                  title="Delete Faculty"
                                >
                                  <Trash2 className="w-4 h-4" />
                                </button>
                              </div>
                            </td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                </div>
              </div>
            )}

            {/* LECTURES & PRICING TAB */}
            {tab === 'lectures' && (
              <div className="space-y-5">
                <div className="flex flex-col md:flex-row gap-3 justify-between">
                  <div className="flex flex-col sm:flex-row gap-3 flex-1">
                    <div className="relative sm:w-80">
                      <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
                      <input
                        type="text"
                        value={lectureSearch}
                        onChange={(e) => setLectureSearch(e.target.value)}
                        placeholder="Search lectures, subject, faculty..."
                        className="w-full pl-10 pr-4 py-2.5 rounded-xl bg-white border border-slate-200 text-slate-900 placeholder:text-slate-400 text-sm outline-none focus:border-royal-600"
                      />
                    </div>
                    <select
                      value={lectureCatFilter}
                      onChange={(e) => setLectureCatFilter(e.target.value)}
                      className="px-4 py-2.5 rounded-xl bg-white border border-slate-200 text-slate-900 text-sm font-medium outline-none"
                    >
                      <option value="ALL">All Categories</option>
                      {categories.map((c) => (
                        <option key={c.id} value={c.code}>
                          {c.code}
                        </option>
                      ))}
                    </select>
                  </div>
                  <button
                    type="button"
                    onClick={openAddLecture}
                    className="px-4 py-2.5 rounded-xl bg-royal-700 text-white text-sm font-semibold flex items-center justify-center gap-2"
                  >
                    <Plus className="w-4 h-4" />
                    Add Lecture
                  </button>
                </div>

                <div className="bg-white rounded-3xl border border-slate-200 shadow-card overflow-hidden">
                  <div className="overflow-x-auto">
                    <table className="w-full text-left text-sm">
                      <thead className="bg-slate-50 text-xs font-semibold uppercase text-slate-500 border-b border-slate-200">
                        <tr>
                          <th className="px-6 py-3.5">Lecture</th>
                          <th className="px-6 py-3.5">Category</th>
                          <th className="px-6 py-3.5">Faculty</th>
                          <th className="px-6 py-3.5">Price / MRP</th>
                          <th className="px-6 py-3.5 text-right">Actions</th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-slate-100">
                        {filteredLectures.map((l) => (
                          <tr key={l.id} className="hover:bg-slate-50/70">
                            <td className="px-6 py-4">
                              <div className="font-semibold text-slate-900 line-clamp-1">{l.title}</div>
                              <div className="text-xs text-slate-500">
                                {l.subject} • {l.level} • {l.durationHours}h
                              </div>
                            </td>
                            <td className="px-6 py-4 whitespace-nowrap">
                              <span className="px-2.5 py-0.5 rounded bg-royal-50 text-royal-700 text-xs font-semibold">
                                {l.category?.code}
                              </span>
                            </td>
                            <td className="px-6 py-4 text-xs font-medium text-slate-700">
                              {l.faculty?.name}
                            </td>
                            <td className="px-6 py-4 whitespace-nowrap">
                              <div className="font-bold text-slate-900">{formatINR(l.price)}</div>
                              <div className="text-xs text-slate-400 line-through">{formatINR(l.mrp)}</div>
                            </td>
                            <td className="px-6 py-4 text-right whitespace-nowrap">
                              <div className="inline-flex items-center gap-1.5">
                                <button
                                  type="button"
                                  onClick={() => openEditLecture(l)}
                                  className="p-2 rounded-lg text-royal-700 hover:bg-royal-50"
                                  title="Edit Lecture & Pricing"
                                >
                                  <Edit3 className="w-4 h-4" />
                                </button>
                                <button
                                  type="button"
                                  onClick={() => deleteLecture(l.id)}
                                  className="p-2 rounded-lg text-rose-600 hover:bg-rose-50"
                                  title="Delete Lecture"
                                >
                                  <Trash2 className="w-4 h-4" />
                                </button>
                              </div>
                            </td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                </div>
              </div>
            )}

            {/* CATEGORIES TAB */}
            {tab === 'categories' && (
              <div className="space-y-5">
                <div className="flex justify-between items-center">
                  <p className="text-sm text-slate-600">
                    Manage CA, CS, CMA, and CFA course categories.
                  </p>
                  <button
                    type="button"
                    onClick={openAddCategory}
                    className="px-4 py-2.5 rounded-xl bg-royal-700 text-white text-sm font-semibold flex items-center gap-2"
                  >
                    <Plus className="w-4 h-4" />
                    Add Category
                  </button>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
                  {categories.map((cat) => (
                    <div
                      key={cat.id}
                      className="bg-white rounded-2xl border border-slate-200 p-6 shadow-card flex items-start justify-between gap-4"
                    >
                      <div>
                        <div className="flex items-center gap-2">
                          <span className="px-2.5 py-0.5 rounded bg-navy-900 text-white text-xs font-semibold">
                            {cat.code}
                          </span>
                          <span className="text-xs font-medium text-royal-700">
                            {cat._count?.lectures ?? 0} lectures
                          </span>
                        </div>
                        <h3 className="text-lg font-bold text-slate-900 mt-2">{cat.name}</h3>
                        <p className="text-xs text-slate-500 mt-1">{cat.tagline}</p>
                        <p className="text-xs text-slate-600 mt-2 line-clamp-2">{cat.description}</p>
                      </div>
                      <button
                        type="button"
                        onClick={() => openEditCategory(cat)}
                        className="p-2 rounded-lg text-royal-700 hover:bg-royal-50 shrink-0"
                        title="Edit Category"
                      >
                        <Edit3 className="w-4 h-4" />
                      </button>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {/* STUDENTS TAB */}
            {tab === 'students' && (
              <div className="space-y-5">
                <div className="flex flex-col sm:flex-row gap-3">
                  <div className="relative sm:w-80">
                    <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
                    <input
                      type="text"
                      value={studentSearch}
                      onChange={(e) => setStudentSearch(e.target.value)}
                      placeholder="Search student name, email, city..."
                      className="w-full pl-10 pr-4 py-2.5 rounded-xl bg-white border border-slate-200 text-slate-900 placeholder:text-slate-400 text-sm outline-none focus:border-royal-600"
                    />
                  </div>
                  <select
                    value={studentCourseFilter}
                    onChange={(e) => setStudentCourseFilter(e.target.value)}
                    className="px-4 py-2.5 rounded-xl bg-white border border-slate-200 text-slate-900 text-sm font-medium outline-none"
                  >
                    <option value="ALL">All Target Courses</option>
                    <option value="CA">CA</option>
                    <option value="CS">CS</option>
                    <option value="CMA">CMA</option>
                    <option value="CFA">CFA</option>
                  </select>
                </div>

                <div className="bg-white rounded-3xl border border-slate-200 shadow-card overflow-hidden">
                  <div className="overflow-x-auto">
                    <table className="w-full text-left text-sm">
                      <thead className="bg-slate-50 text-xs font-semibold uppercase text-slate-500 border-b border-slate-200">
                        <tr>
                          <th className="px-6 py-3.5">Student</th>
                          <th className="px-6 py-3.5">Phone &amp; City</th>
                          <th className="px-6 py-3.5">Target Course</th>
                          <th className="px-6 py-3.5">Joined</th>
                          <th className="px-6 py-3.5">Orders</th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-slate-100">
                        {filteredStudents.map((s) => (
                          <tr key={s.id} className="hover:bg-slate-50/70">
                            <td className="px-6 py-4">
                              <div className="font-semibold text-slate-900">{s.name}</div>
                              <div className="text-xs text-slate-500">{s.email}</div>
                            </td>
                            <td className="px-6 py-4 text-xs text-slate-600">
                              <div>{s.studentProfile?.phone || '—'}</div>
                              <div>{s.studentProfile?.city || '—'}</div>
                            </td>
                            <td className="px-6 py-4 whitespace-nowrap">
                              <span className="px-2.5 py-0.5 rounded bg-royal-50 text-royal-700 text-xs font-semibold">
                                {s.studentProfile?.targetCourse || 'CA'} ({s.studentProfile?.attemptYear || '2026'})
                              </span>
                            </td>
                            <td className="px-6 py-4 text-xs text-slate-600 whitespace-nowrap">{formatDate(s.createdAt)}</td>
                            <td className="px-6 py-4 font-semibold text-slate-900 whitespace-nowrap">
                              {s._count?.orders ?? 0} orders
                            </td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                </div>
              </div>
            )}

            {/* ORDERS & VERIFICATION TAB */}
            {tab === 'orders' && (
              <div className="space-y-5">
                <div className="flex flex-col sm:flex-row gap-3">
                  <div className="relative sm:w-80">
                    <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
                    <input
                      type="text"
                      value={orderSearch}
                      onChange={(e) => setOrderSearch(e.target.value)}
                      placeholder="Search order #, student, Razorpay ID..."
                      className="w-full pl-10 pr-4 py-2.5 rounded-xl bg-white border border-slate-200 text-slate-900 placeholder:text-slate-400 text-sm outline-none focus:border-royal-600"
                    />
                  </div>
                  <select
                    value={orderStatusFilter}
                    onChange={(e) => setOrderStatusFilter(e.target.value)}
                    className="px-4 py-2.5 rounded-xl bg-white border border-slate-200 text-slate-900 text-sm font-medium outline-none"
                  >
                    <option value="ALL">All Statuses</option>
                    <option value="PAID">PAID</option>
                    <option value="PENDING">PENDING</option>
                    <option value="FAILED">FAILED</option>
                  </select>
                </div>

                <div className="bg-white rounded-3xl border border-slate-200 shadow-card overflow-hidden">
                  <div className="overflow-x-auto">
                    <table className="w-full text-left text-sm">
                      <thead className="bg-slate-50 text-xs font-semibold uppercase text-slate-500 border-b border-slate-200">
                        <tr>
                          <th className="px-6 py-3.5">Order #</th>
                          <th className="px-6 py-3.5">Student</th>
                          <th className="px-6 py-3.5">Courses</th>
                          <th className="px-6 py-3.5">Amount</th>
                          <th className="px-6 py-3.5">Status</th>
                          <th className="px-6 py-3.5 text-right">Verify Payment</th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-slate-100">
                        {filteredOrders.map((ord) => (
                          <tr key={ord.id} className="hover:bg-slate-50/70">
                            <td className="px-6 py-4 whitespace-nowrap">
                              <div className="font-mono text-xs font-semibold text-slate-900">
                                {ord.orderNumber}
                              </div>
                              <div className="text-[11px] font-mono text-slate-400">
                                {ord.razorpayOrderId || 'No RZP ID'}
                              </div>
                            </td>
                            <td className="px-6 py-4">
                              <div className="font-medium text-slate-900">
                                {ord.billingName || ord.user?.name}
                              </div>
                              <div className="text-xs text-slate-500">
                                {ord.billingEmail || ord.user?.email}
                              </div>
                            </td>
                            <td className="px-6 py-4 text-xs text-slate-700 max-w-xs">
                              {ord.items.map((i) => i.lectureTitle).join(', ')}
                            </td>
                            <td className="px-6 py-4 font-bold text-slate-900 whitespace-nowrap">
                              {formatINR(ord.totalAmount)}
                            </td>
                            <td className="px-6 py-4 whitespace-nowrap">
                              <span
                                className={`inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-xs font-semibold ${
                                  ord.status === 'PAID'
                                    ? 'bg-emerald-100 text-emerald-800'
                                    : ord.status === 'PENDING'
                                      ? 'bg-amber-100 text-amber-800'
                                      : 'bg-rose-100 text-rose-800'
                                }`}
                              >
                                {ord.status === 'PAID' && <CheckCircle2 className="w-3 h-3" />}
                                {ord.status}
                              </span>
                            </td>
                            <td className="px-6 py-4 text-right whitespace-nowrap">
                              <select
                                value={ord.status}
                                onChange={(e) => handleVerifyOrder(ord.id, e.target.value as OrderStatus)}
                                className="px-3 py-1.5 rounded-lg border border-slate-200 bg-white text-xs font-semibold text-slate-900 outline-none focus:border-royal-600"
                              >
                                <option value="PAID">Mark PAID (Verified)</option>
                                <option value="PENDING">Mark PENDING</option>
                                <option value="FAILED">Mark FAILED</option>
                              </select>
                            </td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                </div>
              </div>
            )}
          </>
        )}
      </div>

      {/* FACULTY MODAL */}
      {facultyModal.open && (
        <div className="fixed inset-0 z-50 bg-navy-950/70 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="bg-white rounded-3xl max-w-lg w-full p-6 sm:p-7 shadow-2xl max-h-[90vh] overflow-y-auto">
            <div className="flex items-center justify-between border-b border-slate-100 pb-3 mb-4">
              <h3 className="text-lg font-bold text-slate-900">
                {facultyModal.editing ? 'Edit Faculty Profile' : 'Add New Faculty'}
              </h3>
              <button type="button" onClick={() => setFacultyModal({ open: false, editing: null })}>
                <X className="w-5 h-5 text-slate-400" />
              </button>
            </div>
            <form onSubmit={saveFaculty} className="space-y-3.5">
              <input
                required
                placeholder="Full Name (e.g. CA Rohan Verma)"
                value={facultyForm.name}
                onChange={(e) => setFacultyForm({ ...facultyForm, name: e.target.value })}
                className="w-full px-3.5 py-2.5 rounded-xl bg-white border border-slate-200 text-slate-900 text-sm outline-none focus:border-royal-600"
              />
              <input
                required
                placeholder="Designation"
                value={facultyForm.designation}
                onChange={(e) => setFacultyForm({ ...facultyForm, designation: e.target.value })}
                className="w-full px-3.5 py-2.5 rounded-xl bg-white border border-slate-200 text-slate-900 text-sm outline-none focus:border-royal-600"
              />
              <input
                required
                placeholder="Qualifications (e.g. FCA, AIR 3)"
                value={facultyForm.qualifications}
                onChange={(e) => setFacultyForm({ ...facultyForm, qualifications: e.target.value })}
                className="w-full px-3.5 py-2.5 rounded-xl bg-white border border-slate-200 text-slate-900 text-sm outline-none focus:border-royal-600"
              />
              <input
                required
                placeholder="Subjects (comma-separated)"
                value={facultyForm.subjects}
                onChange={(e) => setFacultyForm({ ...facultyForm, subjects: e.target.value })}
                className="w-full px-3.5 py-2.5 rounded-xl bg-white border border-slate-200 text-slate-900 text-sm outline-none focus:border-royal-600"
              />
              <div className="grid grid-cols-2 gap-3">
                <input
                  type="number"
                  min={1}
                  placeholder="Experience (yrs)"
                  value={facultyForm.experienceYears}
                  onChange={(e) =>
                    setFacultyForm({ ...facultyForm, experienceYears: Number(e.target.value) })
                  }
                  className="w-full px-3.5 py-2.5 rounded-xl bg-white border border-slate-200 text-slate-900 text-sm outline-none focus:border-royal-600"
                />
                <input
                  type="number"
                  step="0.1"
                  max={5}
                  placeholder="Rating"
                  value={facultyForm.rating}
                  onChange={(e) => setFacultyForm({ ...facultyForm, rating: Number(e.target.value) })}
                  className="w-full px-3.5 py-2.5 rounded-xl bg-white border border-slate-200 text-slate-900 text-sm outline-none focus:border-royal-600"
                />
              </div>
              <textarea
                required
                rows={3}
                placeholder="Faculty Bio..."
                value={facultyForm.bio}
                onChange={(e) => setFacultyForm({ ...facultyForm, bio: e.target.value })}
                className="w-full px-3.5 py-2.5 rounded-xl bg-white border border-slate-200 text-slate-900 text-sm outline-none focus:border-royal-600"
              />
              <label className="flex items-center gap-2 text-xs font-semibold text-slate-800">
                <input
                  type="checkbox"
                  checked={facultyForm.featured}
                  onChange={(e) => setFacultyForm({ ...facultyForm, featured: e.target.checked })}
                />
                Featured on Homepage
              </label>
              <button
                type="submit"
                className="w-full py-3 rounded-xl bg-royal-700 hover:bg-royal-800 text-white font-semibold text-sm"
              >
                {facultyModal.editing ? 'Save Faculty Changes' : 'Create Faculty'}
              </button>
            </form>
          </div>
        </div>
      )}

      {/* LECTURE MODAL */}
      {lectureModal.open && (
        <div className="fixed inset-0 z-50 bg-navy-950/70 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="bg-white rounded-3xl max-w-lg w-full p-6 sm:p-7 shadow-2xl max-h-[90vh] overflow-y-auto">
            <div className="flex items-center justify-between border-b border-slate-100 pb-3 mb-4">
              <h3 className="text-lg font-bold text-slate-900">
                {lectureModal.editing ? 'Edit Lecture & Pricing' : 'Add New Lecture'}
              </h3>
              <button type="button" onClick={() => setLectureModal({ open: false, editing: null })}>
                <X className="w-5 h-5 text-slate-400" />
              </button>
            </div>
            <form onSubmit={saveLecture} className="space-y-3.5">
              <input
                required
                placeholder="Lecture Title"
                value={lectureForm.title}
                onChange={(e) => setLectureForm({ ...lectureForm, title: e.target.value })}
                className="w-full px-3.5 py-2.5 rounded-xl bg-white border border-slate-200 text-slate-900 text-sm outline-none focus:border-royal-600"
              />
              <div className="grid grid-cols-2 gap-3">
                <select
                  required
                  value={lectureForm.categoryId}
                  onChange={(e) => setLectureForm({ ...lectureForm, categoryId: e.target.value })}
                  className="w-full px-3 py-2.5 rounded-xl border border-slate-200 text-sm bg-white text-slate-900 outline-none"
                >
                  {categories.map((c) => (
                    <option key={c.id} value={c.id}>
                      {c.code} — {c.name}
                    </option>
                  ))}
                </select>
                <select
                  required
                  value={lectureForm.facultyId}
                  onChange={(e) => setLectureForm({ ...lectureForm, facultyId: e.target.value })}
                  className="w-full px-3 py-2.5 rounded-xl border border-slate-200 text-sm bg-white text-slate-900 outline-none"
                >
                  {facultyList.map((f) => (
                    <option key={f.id} value={f.id}>
                      {f.name}
                    </option>
                  ))}
                </select>
              </div>
              <div className="grid grid-cols-2 gap-3">
                <input
                  required
                  placeholder="Subject (e.g. Direct Tax)"
                  value={lectureForm.subject}
                  onChange={(e) => setLectureForm({ ...lectureForm, subject: e.target.value })}
                  className="w-full px-3.5 py-2.5 rounded-xl bg-white border border-slate-200 text-slate-900 text-sm outline-none focus:border-royal-600"
                />
                <input
                  required
                  placeholder="Level (e.g. CA Final)"
                  value={lectureForm.level}
                  onChange={(e) => setLectureForm({ ...lectureForm, level: e.target.value })}
                  className="w-full px-3.5 py-2.5 rounded-xl bg-white border border-slate-200 text-slate-900 text-sm outline-none focus:border-royal-600"
                />
              </div>
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="text-[11px] font-semibold text-slate-500">Selling Price (₹)</label>
                  <input
                    required
                    type="number"
                    min={1}
                    value={lectureForm.price}
                    onChange={(e) => setLectureForm({ ...lectureForm, price: Number(e.target.value) })}
                    className="w-full px-3.5 py-2 rounded-xl bg-white border border-slate-200 text-slate-900 text-sm outline-none focus:border-royal-600"
                  />
                </div>
                <div>
                  <label className="text-[11px] font-semibold text-slate-500">MRP (₹)</label>
                  <input
                    required
                    type="number"
                    min={1}
                    value={lectureForm.mrp}
                    onChange={(e) => setLectureForm({ ...lectureForm, mrp: Number(e.target.value) })}
                    className="w-full px-3.5 py-2 rounded-xl bg-white border border-slate-200 text-slate-900 text-sm outline-none focus:border-royal-600"
                  />
                </div>
              </div>
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="text-[11px] font-semibold text-slate-500">Duration (Hours)</label>
                  <input
                    type="number"
                    min={1}
                    value={lectureForm.durationHours}
                    onChange={(e) =>
                      setLectureForm({ ...lectureForm, durationHours: Number(e.target.value) })
                    }
                    className="w-full px-3.5 py-2 rounded-xl bg-white border border-slate-200 text-slate-900 text-sm outline-none focus:border-royal-600"
                  />
                </div>
                <div>
                  <label className="text-[11px] font-semibold text-slate-500">Validity (Months)</label>
                  <input
                    type="number"
                    min={1}
                    value={lectureForm.validityMonths}
                    onChange={(e) =>
                      setLectureForm({ ...lectureForm, validityMonths: Number(e.target.value) })
                    }
                    className="w-full px-3.5 py-2 rounded-xl bg-white border border-slate-200 text-slate-900 text-sm outline-none focus:border-royal-600"
                  />
                </div>
              </div>
              <textarea
                required
                rows={3}
                placeholder="Course Description..."
                value={lectureForm.description}
                onChange={(e) => setLectureForm({ ...lectureForm, description: e.target.value })}
                className="w-full px-3.5 py-2.5 rounded-xl bg-white border border-slate-200 text-slate-900 text-sm outline-none focus:border-royal-600"
              />
              <button
                type="submit"
                className="w-full py-3 rounded-xl bg-royal-700 hover:bg-royal-800 text-white font-semibold text-sm"
              >
                {lectureModal.editing ? 'Save Lecture Changes' : 'Create Lecture'}
              </button>
            </form>
          </div>
        </div>
      )}

      {/* CATEGORY MODAL */}
      {categoryModal.open && (
        <div className="fixed inset-0 z-50 bg-navy-950/70 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="bg-white rounded-3xl max-w-md w-full p-6 shadow-2xl">
            <div className="flex items-center justify-between border-b border-slate-100 pb-3 mb-4">
              <h3 className="text-lg font-bold text-slate-900">
                {categoryModal.editing ? 'Edit Category' : 'Add Category'}
              </h3>
              <button type="button" onClick={() => setCategoryModal({ open: false, editing: null })}>
                <X className="w-5 h-5 text-slate-400" />
              </button>
            </div>
            <form onSubmit={saveCategory} className="space-y-3.5">
              <input
                required
                placeholder="Category Name"
                value={categoryForm.name}
                onChange={(e) => setCategoryForm({ ...categoryForm, name: e.target.value })}
                className="w-full px-3.5 py-2.5 rounded-xl bg-white border border-slate-200 text-slate-900 text-sm outline-none focus:border-royal-600"
              />
              <div className="grid grid-cols-2 gap-3">
                <input
                  required
                  placeholder="Code (e.g. CA)"
                  value={categoryForm.code}
                  onChange={(e) => setCategoryForm({ ...categoryForm, code: e.target.value })}
                  className="w-full px-3.5 py-2.5 rounded-xl bg-white border border-slate-200 text-slate-900 text-sm outline-none focus:border-royal-600"
                />
                <input
                  required
                  placeholder="Slug (e.g. ca)"
                  value={categoryForm.slug}
                  onChange={(e) => setCategoryForm({ ...categoryForm, slug: e.target.value })}
                  className="w-full px-3.5 py-2.5 rounded-xl bg-white border border-slate-200 text-slate-900 text-sm outline-none focus:border-royal-600"
                />
              </div>
              <input
                placeholder="Tagline"
                value={categoryForm.tagline}
                onChange={(e) => setCategoryForm({ ...categoryForm, tagline: e.target.value })}
                className="w-full px-3.5 py-2.5 rounded-xl bg-white border border-slate-200 text-slate-900 text-sm outline-none focus:border-royal-600"
              />
              <textarea
                required
                rows={3}
                placeholder="Description"
                value={categoryForm.description}
                onChange={(e) => setCategoryForm({ ...categoryForm, description: e.target.value })}
                className="w-full px-3.5 py-2.5 rounded-xl bg-white border border-slate-200 text-slate-900 text-sm outline-none focus:border-royal-600"
              />
              <button
                type="submit"
                className="w-full py-3 rounded-xl bg-royal-700 hover:bg-royal-800 text-white font-semibold text-sm"
              >
                {categoryModal.editing ? 'Update Category' : 'Create Category'}
              </button>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
