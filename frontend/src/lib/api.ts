import { demoStore } from './demo-store';
import {
  AdminOverviewData,
  Category,
  Faculty,
  Lecture,
  Order,
  OrderStatus,
  RazorpayOrderInit,
  StudentDashboardData,
  User,
} from './types';

const API_BASE = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:4000/api';
const TOKEN_KEY = 'facultydekho_token';
const DEMO_FLAG_KEY = 'facultydekho_use_demo_mode';

export function getToken(): string | null {
  if (typeof window === 'undefined') return null;
  return localStorage.getItem(TOKEN_KEY);
}

export function setToken(token: string | null) {
  if (typeof window === 'undefined') return;
  if (token) localStorage.setItem(TOKEN_KEY, token);
  else localStorage.removeItem(TOKEN_KEY);
}

export function isDemoModeEnabled(): boolean {
  if (process.env.NEXT_PUBLIC_DEMO_MODE === 'true') return true;
  if (typeof window === 'undefined') return false;
  return localStorage.getItem(DEMO_FLAG_KEY) === 'true';
}

export function setDemoModeEnabled(enabled: boolean) {
  if (typeof window === 'undefined') return;
  if (enabled) localStorage.setItem(DEMO_FLAG_KEY, 'true');
  else localStorage.removeItem(DEMO_FLAG_KEY);
}

async function request<T>(path: string, options: RequestInit = {}): Promise<T> {
  const token = getToken();
  const headers: Record<string, string> = {
    'Content-Type': 'application/json',
    ...((options.headers as Record<string, string>) || {}),
  };
  if (token) headers.Authorization = `Bearer ${token}`;

  const res = await fetch(`${API_BASE}${path}`, {
    ...options,
    headers,
    cache: 'no-store',
  });

  if (!res.ok) {
    let message = `Request failed (${res.status})`;
    try {
      const errBody = await res.json();
      if (Array.isArray(errBody?.message)) message = errBody.message.join(', ');
      else if (errBody?.message) message = errBody.message;
    } catch {
      // ignore json parse failure
    }
    throw new Error(message);
  }

  return res.json() as Promise<T>;
}

async function withFallback<T>(apiFn: () => Promise<T>, demoFn: () => T): Promise<T> {
  if (isDemoModeEnabled()) {
    return demoFn();
  }
  try {
    return await apiFn();
  } catch (err) {
    // Only auto-fallback on network unavailability (TypeError: Failed to fetch)
    if (err instanceof TypeError || (err instanceof Error && /fetch|network|ECONNREFUSED/i.test(err.message))) {
      setDemoModeEnabled(true);
      return demoFn();
    }
    throw err;
  }
}

export const api = {
  // Auth
  login: (email: string, password: string) =>
    withFallback<{ accessToken: string; user: User }>(
      () => request('/auth/login', { method: 'POST', body: JSON.stringify({ email, password }) }),
      () => demoStore.login(email, password),
    ),

  register: (payload: Record<string, string>) =>
    withFallback<{ accessToken: string; user: User }>(
      () => request('/auth/register', { method: 'POST', body: JSON.stringify(payload) }),
      () => demoStore.register(payload),
    ),

  forgotPassword: (email: string) =>
    withFallback<{ message: string; demoResetToken?: string }>(
      () => request('/auth/forgot-password', { method: 'POST', body: JSON.stringify({ email }) }),
      () => ({
        message: 'Password reset link generated for your email address.',
        demoResetToken: 'demo_reset_' + Math.random().toString(36).slice(2, 12),
      }),
    ),

  resetPassword: (token: string, newPassword: string) =>
    withFallback<{ message: string }>(
      () =>
        request('/auth/reset-password', {
          method: 'POST',
          body: JSON.stringify({ token, newPassword }),
        }),
      () => ({ message: 'Password reset successfully. Please sign in.' }),
    ),

  getMe: () =>
    withFallback<User>(
      () => request('/auth/me'),
      () => demoStore.getMe(getToken() || ''),
    ),

  // Catalog
  getCategories: () =>
    withFallback<Category[]>(
      () => request('/categories'),
      () => demoStore.getCategories(),
    ),

  getFaculty: (params?: { featured?: string; category?: string; search?: string }) => {
    const qs = new URLSearchParams();
    if (params?.featured) qs.set('featured', params.featured);
    if (params?.category) qs.set('category', params.category);
    if (params?.search) qs.set('search', params.search);
    const suffix = qs.toString() ? `?${qs.toString()}` : '';
    return withFallback<Faculty[]>(
      () => request(`/faculty${suffix}`),
      () => demoStore.getFaculty(params),
    );
  },

  getFacultyOne: (slug: string) =>
    withFallback<Faculty>(
      () => request(`/faculty/${encodeURIComponent(slug)}`),
      () => demoStore.getFacultyOne(slug),
    ),

  getLectures: (params?: Record<string, string | undefined>) => {
    const qs = new URLSearchParams();
    if (params) {
      Object.entries(params).forEach(([k, v]) => {
        if (v !== undefined && v !== '') qs.set(k, v);
      });
    }
    const suffix = qs.toString() ? `?${qs.toString()}` : '';
    return withFallback<Lecture[]>(
      () => request(`/lectures${suffix}`),
      () => demoStore.getLectures(params),
    );
  },

  getSubjects: (category?: string) => {
    const qs = category && category !== 'ALL' ? `?category=${encodeURIComponent(category)}` : '';
    return withFallback<string[]>(
      () => request(`/lectures/subjects${qs}`),
      () => demoStore.getSubjects(category),
    );
  },

  getLectureOne: (slug: string) =>
    withFallback<Lecture>(
      () => request(`/lectures/${encodeURIComponent(slug)}`),
      () => demoStore.getLectureOne(slug),
    ),

  // Student Portal
  getStudentDashboard: () =>
    withFallback<StudentDashboardData>(
      () => request('/students/dashboard'),
      () => demoStore.getStudentDashboard(demoStore.getMe(getToken() || '').id),
    ),

  updateProfile: (payload: Record<string, string>) =>
    withFallback<User>(
      () => request('/students/profile', { method: 'PATCH', body: JSON.stringify(payload) }),
      () => demoStore.updateProfile(demoStore.getMe(getToken() || '').id, payload),
    ),

  getMyOrders: () =>
    withFallback<Order[]>(
      () => request('/orders/my'),
      () => demoStore.getMyOrders(demoStore.getMe(getToken() || '').id),
    ),

  getOrderOne: (id: string) =>
    withFallback<Order>(
      () => request(`/orders/${encodeURIComponent(id)}`),
      () => demoStore.getOrderOne(id),
    ),

  createOrder: (payload: {
    lectureIds: string[];
    billingName?: string;
    billingEmail?: string;
    billingPhone?: string;
  }) =>
    withFallback<Order>(
      () => request('/orders', { method: 'POST', body: JSON.stringify(payload) }),
      () => demoStore.createOrder(demoStore.getMe(getToken() || '').id, payload),
    ),

  createRazorpayOrder: (orderId: string) =>
    withFallback<RazorpayOrderInit>(
      () =>
        request('/payments/razorpay/create-order', {
          method: 'POST',
          body: JSON.stringify({ orderId }),
        }),
      () => demoStore.createRazorpayOrder(orderId),
    ),

  verifyRazorpayPayment: (payload: {
    orderId: string;
    razorpayOrderId: string;
    razorpayPaymentId: string;
    razorpaySignature?: string;
    method?: string;
    mode?: 'RAZORPAY' | 'TEST_SIMULATOR';
  }) =>
    withFallback<{ verified: boolean; message: string; order: Order }>(
      () =>
        request('/payments/razorpay/verify', {
          method: 'POST',
          body: JSON.stringify(payload),
        }),
      () => demoStore.verifyPayment(payload),
    ),

  failRazorpayPayment: (payload: { orderId: string; razorpayOrderId?: string; reason?: string }) =>
    withFallback<{ updated: boolean }>(
      () =>
        request('/payments/razorpay/fail', {
          method: 'POST',
          body: JSON.stringify(payload),
        }),
      () => ({ updated: true }),
    ),

  // Admin Portal
  getAdminOverview: () =>
    withFallback<AdminOverviewData>(
      () => request('/admin/overview'),
      () => demoStore.getAdminOverview(),
    ),

  adminListFaculty: () =>
    withFallback<Faculty[]>(
      () => request('/admin/faculty'),
      () => demoStore.adminListFaculty(),
    ),

  adminCreateFaculty: (payload: Record<string, unknown>) =>
    withFallback<Faculty>(
      () => request('/admin/faculty', { method: 'POST', body: JSON.stringify(payload) }),
      () => demoStore.adminCreateFaculty(payload),
    ),

  adminUpdateFaculty: (id: string, payload: Record<string, unknown>) =>
    withFallback<Faculty>(
      () => request(`/admin/faculty/${id}`, { method: 'PATCH', body: JSON.stringify(payload) }),
      () => demoStore.adminUpdateFaculty(id, payload),
    ),

  adminDeleteFaculty: (id: string) =>
    withFallback<{ deleted: boolean }>(
      () => request(`/admin/faculty/${id}`, { method: 'DELETE' }),
      () => demoStore.adminDeleteFaculty(id),
    ),

  adminListLectures: () =>
    withFallback<Lecture[]>(
      () => request('/admin/lectures'),
      () => demoStore.adminListLectures(),
    ),

  adminCreateLecture: (payload: Record<string, unknown>) =>
    withFallback<Lecture>(
      () => request('/admin/lectures', { method: 'POST', body: JSON.stringify(payload) }),
      () => demoStore.adminCreateLecture(payload),
    ),

  adminUpdateLecture: (id: string, payload: Record<string, unknown>) =>
    withFallback<Lecture>(
      () => request(`/admin/lectures/${id}`, { method: 'PATCH', body: JSON.stringify(payload) }),
      () => demoStore.adminUpdateLecture(id, payload),
    ),

  adminDeleteLecture: (id: string) =>
    withFallback<{ deleted: boolean }>(
      () => request(`/admin/lectures/${id}`, { method: 'DELETE' }),
      () => demoStore.adminDeleteLecture(id),
    ),

  adminListCategories: () =>
    withFallback<Category[]>(
      () => request('/admin/categories'),
      () => demoStore.adminListCategories(),
    ),

  adminCreateCategory: (payload: Record<string, unknown>) =>
    withFallback<Category>(
      () => request('/admin/categories', { method: 'POST', body: JSON.stringify(payload) }),
      () => demoStore.adminCreateCategory(payload),
    ),

  adminUpdateCategory: (id: string, payload: Record<string, unknown>) =>
    withFallback<Category>(
      () => request(`/admin/categories/${id}`, { method: 'PATCH', body: JSON.stringify(payload) }),
      () => demoStore.adminUpdateCategory(id, payload),
    ),

  adminListStudents: () =>
    withFallback<any[]>(
      () => request('/admin/students'),
      () => demoStore.adminListStudents(),
    ),

  adminListOrders: () =>
    withFallback<Order[]>(
      () => request('/admin/orders'),
      () => demoStore.adminListOrders(),
    ),

  adminVerifyOrderPayment: (orderId: string, status: OrderStatus) =>
    withFallback<Order>(
      () =>
        request(`/admin/orders/${orderId}/verify-payment`, {
          method: 'PATCH',
          body: JSON.stringify({ status }),
        }),
      () => demoStore.adminVerifyOrder(orderId, status),
    ),
};
