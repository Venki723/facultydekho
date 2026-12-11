import { SEED_CATEGORIES, SEED_FACULTY, SEED_LECTURES_RAW } from './demo-data';
import {
  AdminOverviewData,
  Category,
  Faculty,
  Lecture,
  Order,
  OrderStatus,
  PaymentStatus,
  RazorpayOrderInit,
  StudentDashboardData,
  User,
} from './types';

interface DemoUserRecord extends User {
  password: string;
}

interface DemoState {
  categories: Category[];
  faculty: Faculty[];
  lectures: any[];
  users: DemoUserRecord[];
  orders: Order[];
}

const STORAGE_KEY = 'facultydekho_demo_state_v1';

function buildInitialState(): DemoState {
  const categories: Category[] = SEED_CATEGORIES.map((c) => ({ ...c }));
  const faculty: Faculty[] = SEED_FACULTY.map((f) => ({ ...f }));
  const lectures = SEED_LECTURES_RAW.map((l) => ({ ...l }));

  const users: DemoUserRecord[] = [
    {
      id: 'user-admin',
      email: 'admin@facultydekho.com',
      name: 'FacultyDekho Admin',
      role: 'ADMIN',
      password: 'Admin@123',
      createdAt: new Date(Date.now() - 30 * 86400000).toISOString(),
      studentProfile: null,
    },
    {
      id: 'user-student-1',
      email: 'student@facultydekho.com',
      name: 'Aarav Sharma',
      role: 'STUDENT',
      password: 'Student@123',
      createdAt: new Date(Date.now() - 20 * 86400000).toISOString(),
      studentProfile: {
        id: 'prof-1',
        userId: 'user-student-1',
        phone: '+91 9876543210',
        city: 'Mumbai',
        state: 'Maharashtra',
        targetCourse: 'CA',
        attemptYear: 'Nov 2026',
      },
    },
    {
      id: 'user-student-2',
      email: 'ananya.verma@example.com',
      name: 'Ananya Verma',
      role: 'STUDENT',
      password: 'Student@123',
      createdAt: new Date(Date.now() - 12 * 86400000).toISOString(),
      studentProfile: {
        id: 'prof-2',
        userId: 'user-student-2',
        phone: '+91 9811223344',
        city: 'New Delhi',
        state: 'Delhi',
        targetCourse: 'CS',
        attemptYear: 'Dec 2026',
      },
    },
    {
      id: 'user-student-3',
      email: 'rohan.nair@example.com',
      name: 'Rohan Nair',
      role: 'STUDENT',
      password: 'Student@123',
      createdAt: new Date(Date.now() - 7 * 86400000).toISOString(),
      studentProfile: {
        id: 'prof-3',
        userId: 'user-student-3',
        phone: '+91 9900112233',
        city: 'Bengaluru',
        state: 'Karnataka',
        targetCourse: 'CFA',
        attemptYear: 'Aug 2026',
      },
    },
  ];

  const orders: Order[] = [
    {
      id: 'ord-1001',
      orderNumber: 'FD-2026-1001',
      userId: 'user-student-1',
      totalAmount: 19498,
      currency: 'INR',
      status: 'PAID',
      razorpayOrderId: 'order_demo_FD1001',
      billingName: 'Aarav Sharma',
      billingEmail: 'student@facultydekho.com',
      billingPhone: '+91 9876543210',
      createdAt: new Date(Date.now() - 5 * 86400000).toISOString(),
      items: [
        {
          id: 'oi-1',
          orderId: 'ord-1001',
          lectureId: 'lec-1',
          priceAtPurchase: 11999,
          lectureTitle: 'CA Final Financial Reporting (FR) Comprehensive Regular Batch',
          facultyName: 'CA Arvind Mehta',
          categoryCode: 'CA',
        },
        {
          id: 'oi-2',
          orderId: 'ord-1001',
          lectureId: 'lec-2',
          priceAtPurchase: 7499,
          lectureTitle: 'CA Final Direct Tax Laws & International Taxation Fast-Track',
          facultyName: 'CA Priya Deshmukh',
          categoryCode: 'CA',
        },
      ],
      payments: [
        {
          id: 'pay-1',
          orderId: 'ord-1001',
          razorpayOrderId: 'order_demo_FD1001',
          razorpayPaymentId: 'pay_demo_FD1001_verified',
          razorpaySignature: 'sig_demo_verified_1001',
          amount: 19498,
          currency: 'INR',
          status: 'VERIFIED',
          method: 'UPI',
          verifiedAt: new Date(Date.now() - 5 * 86400000).toISOString(),
          createdAt: new Date(Date.now() - 5 * 86400000).toISOString(),
        },
      ],
    },
    {
      id: 'ord-1002',
      orderNumber: 'FD-2026-1002',
      userId: 'user-student-1',
      totalAmount: 9999,
      currency: 'INR',
      status: 'PENDING',
      razorpayOrderId: 'order_demo_FD1002',
      billingName: 'Aarav Sharma',
      billingEmail: 'student@facultydekho.com',
      billingPhone: '+91 9876543210',
      createdAt: new Date(Date.now() - 1 * 86400000).toISOString(),
      items: [
        {
          id: 'oi-3',
          orderId: 'ord-1002',
          lectureId: 'lec-3',
          priceAtPurchase: 9999,
          lectureTitle: 'CA Final Advanced Financial Management (AFM) Full Course',
          facultyName: 'CA Harshvardhan Joshi',
          categoryCode: 'CA',
        },
      ],
      payments: [
        {
          id: 'pay-2',
          orderId: 'ord-1002',
          razorpayOrderId: 'order_demo_FD1002',
          amount: 9999,
          currency: 'INR',
          status: 'CREATED',
          method: 'Pending Checkout',
          createdAt: new Date(Date.now() - 1 * 86400000).toISOString(),
        },
      ],
    },
    {
      id: 'ord-1003',
      orderNumber: 'FD-2026-1003',
      userId: 'user-student-2',
      totalAmount: 7999,
      currency: 'INR',
      status: 'PAID',
      razorpayOrderId: 'order_demo_FD1003',
      billingName: 'Ananya Verma',
      billingEmail: 'ananya.verma@example.com',
      billingPhone: '+91 9811223344',
      createdAt: new Date(Date.now() - 2 * 86400000).toISOString(),
      items: [
        {
          id: 'oi-4',
          orderId: 'ord-1003',
          lectureId: 'lec-9',
          priceAtPurchase: 7999,
          lectureTitle: 'CS Executive Company Law & Practice Complete Batch',
          facultyName: 'CS Nandini Iyer',
          categoryCode: 'CS',
        },
      ],
      payments: [
        {
          id: 'pay-3',
          orderId: 'ord-1003',
          razorpayOrderId: 'order_demo_FD1003',
          razorpayPaymentId: 'pay_demo_FD1003_verified',
          razorpaySignature: 'sig_demo_verified_1003',
          amount: 7999,
          currency: 'INR',
          status: 'VERIFIED',
          method: 'Card',
          verifiedAt: new Date(Date.now() - 2 * 86400000).toISOString(),
          createdAt: new Date(Date.now() - 2 * 86400000).toISOString(),
        },
      ],
    },
    {
      id: 'ord-1004',
      orderNumber: 'FD-2026-1004',
      userId: 'user-student-3',
      totalAmount: 18999,
      currency: 'INR',
      status: 'PAID',
      razorpayOrderId: 'order_demo_FD1004',
      billingName: 'Rohan Nair',
      billingEmail: 'rohan.nair@example.com',
      billingPhone: '+91 9900112233',
      createdAt: new Date(Date.now() - 1 * 86400000).toISOString(),
      items: [
        {
          id: 'oi-5',
          orderId: 'ord-1004',
          lectureId: 'lec-20',
          priceAtPurchase: 18999,
          lectureTitle: 'CFA Level I Complete Program — All 10 Topics Intensive',
          facultyName: 'Rohan Malhotra, CFA',
          categoryCode: 'CFA',
        },
      ],
      payments: [
        {
          id: 'pay-4',
          orderId: 'ord-1004',
          razorpayOrderId: 'order_demo_FD1004',
          razorpayPaymentId: 'pay_demo_FD1004_verified',
          razorpaySignature: 'sig_demo_verified_1004',
          amount: 18999,
          currency: 'INR',
          status: 'VERIFIED',
          method: 'NetBanking',
          verifiedAt: new Date(Date.now() - 1 * 86400000).toISOString(),
          createdAt: new Date(Date.now() - 1 * 86400000).toISOString(),
        },
      ],
    },
  ];

  return { categories, faculty, lectures, users, orders };
}

function loadState(): DemoState {
  if (typeof window === 'undefined') return buildInitialState();
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) {
      const init = buildInitialState();
      localStorage.setItem(STORAGE_KEY, JSON.stringify(init));
      return init;
    }
    return JSON.parse(raw) as DemoState;
  } catch {
    return buildInitialState();
  }
}

function saveState(state: DemoState) {
  if (typeof window !== 'undefined') {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
  }
}

function hydrateLecture(raw: any, state: DemoState): Lecture {
  const cat = state.categories.find((c) => c.id === raw.categoryId) || state.categories[0];
  const fac = state.faculty.find((f) => f.id === raw.facultyId) || state.faculty[0];
  return {
    ...raw,
    category: { id: cat.id, code: cat.code, name: cat.name, slug: cat.slug },
    faculty: {
      id: fac.id,
      name: fac.name,
      slug: fac.slug,
      photoUrl: fac.photoUrl,
      designation: fac.designation,
      qualifications: fac.qualifications,
      rating: fac.rating,
    },
  };
}

function hydrateOrder(order: Order, state: DemoState): Order {
  const user = state.users.find((u) => u.id === order.userId);
  return {
    ...order,
    user: user ? { id: user.id, name: user.name, email: user.email } : order.user,
    items: order.items.map((it) => {
      const lec = state.lectures.find((l) => l.id === it.lectureId);
      return {
        ...it,
        lecture: lec ? hydrateLecture(lec, state) : it.lecture,
      };
    }),
  };
}

function slugify(s: string) {
  return s.toLowerCase().trim().replace(/[^a-z0-9\s-]/g, '').replace(/\s+/g, '-');
}

export const demoStore = {
  getCategories(): Category[] {
    const state = loadState();
    return state.categories
      .filter((c) => c.isActive)
      .sort((a, b) => a.displayOrder - b.displayOrder)
      .map((c) => ({
        ...c,
        _count: {
          lectures: state.lectures.filter((l) => l.categoryId === c.id && l.isActive).length,
        },
      }));
  },

  getFaculty(params?: { featured?: string; category?: string; search?: string }): Faculty[] {
    const state = loadState();
    let list = state.faculty.filter((f) => f.isActive);
    if (params?.featured === 'true') list = list.filter((f) => f.featured);
    if (params?.search?.trim()) {
      const q = params.search.toLowerCase();
      list = list.filter(
        (f) =>
          f.name.toLowerCase().includes(q) ||
          f.subjects.toLowerCase().includes(q) ||
          f.qualifications.toLowerCase().includes(q),
      );
    }
    if (params?.category?.trim() && params.category !== 'ALL') {
      const cat = state.categories.find(
        (c) => c.code === params.category!.toUpperCase() || c.slug === params.category!.toLowerCase(),
      );
      if (cat) {
        const facIds = new Set(
          state.lectures.filter((l) => l.categoryId === cat.id && l.isActive).map((l) => l.facultyId),
        );
        list = list.filter((f) => facIds.has(f.id));
      }
    }
    return list.map((f) => ({
      ...f,
      _count: {
        lectures: state.lectures.filter((l) => l.facultyId === f.id && l.isActive).length,
      },
    }));
  },

  getFacultyOne(idOrSlug: string): Faculty {
    const state = loadState();
    const fac = state.faculty.find((f) => f.id === idOrSlug || f.slug === idOrSlug);
    if (!fac) throw new Error('Faculty not found');
    const lectures = state.lectures
      .filter((l) => l.facultyId === fac.id && l.isActive)
      .map((l) => hydrateLecture(l, state));
    return { ...fac, lectures };
  },

  getLectures(params?: Record<string, string | undefined>): Lecture[] {
    const state = loadState();
    let list = state.lectures.filter((l) => l.isActive).map((l) => hydrateLecture(l, state));

    if (params?.category && params.category !== 'ALL') {
      const code = params.category.toUpperCase();
      list = list.filter((l) => l.category.code === code || l.category.slug === params.category!.toLowerCase());
    }
    if (params?.subject && params.subject !== 'ALL') {
      const s = params.subject.toLowerCase();
      list = list.filter((l) => l.subject.toLowerCase().includes(s));
    }
    if (params?.facultyId && params.facultyId !== 'ALL') {
      list = list.filter((l) => l.facultyId === params.facultyId || l.faculty.slug === params.facultyId);
    }
    if (params?.minPrice) {
      const min = Number(params.minPrice);
      if (!Number.isNaN(min)) list = list.filter((l) => l.price >= min);
    }
    if (params?.maxPrice) {
      const max = Number(params.maxPrice);
      if (!Number.isNaN(max)) list = list.filter((l) => l.price <= max);
    }
    if (params?.featured === 'true') list = list.filter((l) => l.isFeatured);
    if (params?.latest === 'true') list = list.filter((l) => l.isLatest);
    if (params?.search?.trim()) {
      const q = params.search.toLowerCase();
      list = list.filter(
        (l) =>
          l.title.toLowerCase().includes(q) ||
          l.subject.toLowerCase().includes(q) ||
          l.level.toLowerCase().includes(q) ||
          l.faculty.name.toLowerCase().includes(q) ||
          l.category.code.toLowerCase().includes(q),
      );
    }

    if (params?.sort === 'price_asc') list.sort((a, b) => a.price - b.price);
    else if (params?.sort === 'price_desc') list.sort((a, b) => b.price - a.price);
    else if (params?.sort === 'latest') list.sort((a, b) => Number(b.isLatest) - Number(a.isLatest));
    else list.sort((a, b) => b.popularityScore - a.popularityScore);

    return list;
  },

  getSubjects(category?: string): string[] {
    const lectures = this.getLectures(category && category !== 'ALL' ? { category } : undefined);
    return Array.from(new Set(lectures.map((l) => l.subject))).sort();
  },

  getLectureOne(idOrSlug: string): Lecture {
    const state = loadState();
    const raw = state.lectures.find((l) => l.id === idOrSlug || l.slug === idOrSlug);
    if (!raw) throw new Error('Lecture not found');
    const lecture = hydrateLecture(raw, state);
    const relatedLectures = state.lectures
      .filter((l) => l.isActive && l.categoryId === raw.categoryId && l.id !== raw.id)
      .slice(0, 3)
      .map((l) => hydrateLecture(l, state));
    return { ...lecture, relatedLectures };
  },

  login(email: string, password: string) {
    const state = loadState();
    const user = state.users.find(
      (u) => u.email.toLowerCase() === email.trim().toLowerCase() && u.password === password,
    );
    if (!user) throw new Error('Invalid email or password');
    const { password: _p, ...safe } = user;
    return { accessToken: `demo-token-${user.id}`, user: safe };
  },

  register(payload: any) {
    const state = loadState();
    const email = payload.email.trim().toLowerCase();
    if (state.users.some((u) => u.email.toLowerCase() === email)) {
      throw new Error('An account with this email already exists');
    }
    const id = `user-${Date.now()}`;
    const newUser: DemoUserRecord = {
      id,
      email,
      name: payload.name.trim(),
      role: 'STUDENT',
      password: payload.password,
      createdAt: new Date().toISOString(),
      studentProfile: {
        id: `prof-${Date.now()}`,
        userId: id,
        phone: payload.phone || null,
        city: payload.city || null,
        state: payload.state || null,
        targetCourse: payload.targetCourse || 'CA',
        attemptYear: payload.attemptYear || 'Nov 2026',
      },
    };
    state.users.push(newUser);
    saveState(state);
    const { password: _p, ...safe } = newUser;
    return { accessToken: `demo-token-${id}`, user: safe };
  },

  getMe(token: string): User {
    const state = loadState();
    const userId = token.replace('demo-token-', '');
    const user = state.users.find((u) => u.id === userId);
    if (!user) throw new Error('Session expired');
    const { password: _p, ...safe } = user;
    return safe;
  },

  updateProfile(userId: string, payload: any): User {
    const state = loadState();
    const idx = state.users.findIndex((u) => u.id === userId);
    if (idx === -1) throw new Error('User not found');
    const user = state.users[idx];
    if (payload.name) user.name = payload.name;
    user.studentProfile = {
      id: user.studentProfile?.id || `prof-${Date.now()}`,
      userId: user.id,
      phone: payload.phone ?? user.studentProfile?.phone ?? null,
      city: payload.city ?? user.studentProfile?.city ?? null,
      state: payload.state ?? user.studentProfile?.state ?? null,
      targetCourse: payload.targetCourse ?? user.studentProfile?.targetCourse ?? 'CA',
      attemptYear: payload.attemptYear ?? user.studentProfile?.attemptYear ?? 'Nov 2026',
    };
    saveState(state);
    const { password: _p, ...safe } = user;
    return safe;
  },

  getStudentDashboard(userId: string): StudentDashboardData {
    const state = loadState();
    const orders = state.orders
      .filter((o) => o.userId === userId)
      .sort((a, b) => +new Date(b.createdAt) - +new Date(a.createdAt))
      .map((o) => hydrateOrder(o, state));

    const paid = orders.filter((o) => o.status === 'PAID');
    const purchasedLectures: any[] = [];
    const seen = new Set<string>();
    for (const o of paid) {
      for (const it of o.items) {
        if (!seen.has(it.lectureId) && it.lecture) {
          seen.add(it.lectureId);
          purchasedLectures.push({
            orderId: o.id,
            orderNumber: o.orderNumber,
            purchasedAt: o.createdAt,
            priceAtPurchase: it.priceAtPurchase,
            lecture: it.lecture,
          });
        }
      }
    }

    return {
      stats: {
        totalOrders: orders.length,
        successfulPayments: paid.length,
        pendingPayments: orders.filter((o) => o.status === 'PENDING').length,
        totalSpent: paid.reduce((acc, o) => acc + o.totalAmount, 0),
      },
      recentPurchases: orders.slice(0, 5),
      purchasedLectures,
    };
  },

  getMyOrders(userId: string): Order[] {
    const state = loadState();
    return state.orders
      .filter((o) => o.userId === userId)
      .sort((a, b) => +new Date(b.createdAt) - +new Date(a.createdAt))
      .map((o) => hydrateOrder(o, state));
  },

  getOrderOne(orderId: string): Order {
    const state = loadState();
    const ord = state.orders.find((o) => o.id === orderId || o.orderNumber === orderId);
    if (!ord) throw new Error('Order not found');
    return hydrateOrder(ord, state);
  },

  createOrder(userId: string, payload: { lectureIds: string[]; billingName?: string; billingEmail?: string; billingPhone?: string }): Order {
    const state = loadState();
    const user = state.users.find((u) => u.id === userId);
    if (!user) throw new Error('Please log in to place an order');
    const itemsRaw = payload.lectureIds
      .map((id) => state.lectures.find((l) => l.id === id))
      .filter(Boolean);
    if (!itemsRaw.length) throw new Error('No valid lectures selected');

    const totalAmount = itemsRaw.reduce((s, l) => s + l.price, 0);
    const id = `ord-${Date.now()}`;
    const orderNumber = `FD-${new Date().getFullYear()}-${String(Math.floor(1000 + Math.random() * 9000))}`;

    const newOrder: Order = {
      id,
      orderNumber,
      userId,
      totalAmount,
      currency: 'INR',
      status: 'PENDING',
      billingName: payload.billingName || user.name,
      billingEmail: payload.billingEmail || user.email,
      billingPhone: payload.billingPhone || user.studentProfile?.phone || '',
      createdAt: new Date().toISOString(),
      items: itemsRaw.map((l, i) => {
        const fac = state.faculty.find((f) => f.id === l.facultyId);
        const cat = state.categories.find((c) => c.id === l.categoryId);
        return {
          id: `oi-${Date.now()}-${i}`,
          orderId: id,
          lectureId: l.id,
          priceAtPurchase: l.price,
          lectureTitle: l.title,
          facultyName: fac?.name || 'Faculty',
          categoryCode: cat?.code || 'CA',
        };
      }),
      payments: [],
    };
    state.orders.unshift(newOrder);
    saveState(state);
    return hydrateOrder(newOrder, state);
  },

  createRazorpayOrder(orderId: string): RazorpayOrderInit {
    const state = loadState();
    const ord = state.orders.find((o) => o.id === orderId);
    if (!ord) throw new Error('Order not found');
    const rzpOrderId = `order_test_${Math.random().toString(36).slice(2, 12)}`;
    ord.razorpayOrderId = rzpOrderId;
    ord.payments.unshift({
      id: `pay-${Date.now()}`,
      orderId: ord.id,
      razorpayOrderId: rzpOrderId,
      amount: ord.totalAmount,
      currency: 'INR',
      status: 'CREATED',
      method: 'Test Simulator',
      createdAt: new Date().toISOString(),
    });
    saveState(state);
    return {
      orderId: ord.id,
      orderNumber: ord.orderNumber,
      razorpayOrderId: rzpOrderId,
      amount: ord.totalAmount,
      amountInPaise: ord.totalAmount * 100,
      currency: 'INR',
      keyId: 'rzp_test_facultydekho_demo',
      isTestSimulator: true,
      prefill: {
        name: ord.billingName,
        email: ord.billingEmail,
        contact: ord.billingPhone,
      },
    };
  },

  verifyPayment(payload: { orderId: string; razorpayOrderId: string; razorpayPaymentId: string; method?: string }) {
    const state = loadState();
    const ord = state.orders.find((o) => o.id === payload.orderId);
    if (!ord) throw new Error('Order not found');
    ord.status = 'PAID';
    const pay = ord.payments[0];
    if (pay) {
      pay.razorpayPaymentId = payload.razorpayPaymentId;
      pay.razorpaySignature = `sig_verified_${Date.now()}`;
      pay.status = 'VERIFIED';
      pay.method = payload.method || 'Test Mode UPI/Card';
      pay.verifiedAt = new Date().toISOString();
    }
    saveState(state);
    return {
      verified: true,
      message: 'Payment verified and order confirmed',
      order: hydrateOrder(ord, state),
    };
  },

  // Admin methods
  getAdminOverview(): AdminOverviewData {
    const state = loadState();
    const paid = state.orders.filter((o) => o.status === 'PAID');
    return {
      totalStudents: state.users.filter((u) => u.role === 'STUDENT').length,
      totalFaculty: state.faculty.length,
      totalLectures: state.lectures.length,
      totalOrders: state.orders.length,
      totalRevenue: paid.reduce((s, o) => s + o.totalAmount, 0),
      paidOrdersCount: paid.length,
      pendingOrdersCount: state.orders.filter((o) => o.status === 'PENDING').length,
      recentOrders: state.orders.slice(0, 6).map((o) => hydrateOrder(o, state)),
    };
  },

  adminListFaculty(): Faculty[] {
    return this.getFaculty();
  },

  adminCreateFaculty(dto: any): Faculty {
    const state = loadState();
    const fac: Faculty = {
      id: `fac-${Date.now()}`,
      name: dto.name,
      slug: slugify(dto.name),
      photoUrl: dto.photoUrl || '/images/faculty/faculty-1.svg',
      designation: dto.designation,
      qualifications: dto.qualifications,
      subjects: dto.subjects,
      bio: dto.bio,
      experienceYears: Number(dto.experienceYears || 8),
      rating: Number(dto.rating || 4.8),
      studentsTaught: Number(dto.studentsTaught || 5000),
      featured: Boolean(dto.featured),
      isActive: true,
      _count: { lectures: 0 },
    };
    state.faculty.unshift(fac);
    saveState(state);
    return fac;
  },

  adminUpdateFaculty(id: string, dto: any): Faculty {
    const state = loadState();
    const idx = state.faculty.findIndex((f) => f.id === id);
    if (idx === -1) throw new Error('Faculty not found');
    state.faculty[idx] = { ...state.faculty[idx], ...dto };
    saveState(state);
    return state.faculty[idx];
  },

  adminDeleteFaculty(id: string) {
    const state = loadState();
    if (state.lectures.some((l) => l.facultyId === id)) {
      throw new Error('Cannot delete faculty with linked lectures. Reassign or delete lectures first.');
    }
    state.faculty = state.faculty.filter((f) => f.id !== id);
    saveState(state);
    return { deleted: true };
  },

  adminListLectures(): Lecture[] {
    const state = loadState();
    return state.lectures.map((l) => hydrateLecture(l, state));
  },

  adminCreateLecture(dto: any): Lecture {
    const state = loadState();
    const raw = {
      id: `lec-${Date.now()}`,
      title: dto.title,
      slug: `${slugify(dto.title)}-${Date.now().toString().slice(-3)}`,
      description: dto.description,
      subject: dto.subject,
      level: dto.level,
      durationHours: Number(dto.durationHours || 120),
      validityMonths: Number(dto.validityMonths || 9),
      viewsAllowed: dto.viewsAllowed || '1.8x Views',
      language: dto.language || 'Hindi + English (Hinglish)',
      deliveryMode: dto.deliveryMode || 'Google Drive / Pen Drive',
      price: Number(dto.price),
      mrp: Number(dto.mrp || Math.round(Number(dto.price) * 1.25)),
      thumbnailUrl: dto.thumbnailUrl || '/images/lectures/ca-fr.svg',
      popularityScore: Number(dto.popularityScore || 85),
      isFeatured: Boolean(dto.isFeatured),
      isLatest: dto.isLatest !== undefined ? Boolean(dto.isLatest) : true,
      isActive: true,
      categoryId: dto.categoryId,
      facultyId: dto.facultyId,
    };
    state.lectures.unshift(raw);
    saveState(state);
    return hydrateLecture(raw, state);
  },

  adminUpdateLecture(id: string, dto: any): Lecture {
    const state = loadState();
    const idx = state.lectures.findIndex((l) => l.id === id);
    if (idx === -1) throw new Error('Lecture not found');
    state.lectures[idx] = { ...state.lectures[idx], ...dto };
    saveState(state);
    return hydrateLecture(state.lectures[idx], state);
  },

  adminDeleteLecture(id: string) {
    const state = loadState();
    state.lectures = state.lectures.filter((l) => l.id !== id);
    saveState(state);
    return { deleted: true };
  },

  adminListCategories(): Category[] {
    const state = loadState();
    return state.categories.map((c) => ({
      ...c,
      _count: { lectures: state.lectures.filter((l) => l.categoryId === c.id).length },
    }));
  },

  adminCreateCategory(dto: any): Category {
    const state = loadState();
    const cat: Category = {
      id: `cat-${Date.now()}`,
      name: dto.name,
      code: dto.code.toUpperCase(),
      slug: slugify(dto.slug || dto.code),
      description: dto.description,
      tagline: dto.tagline || '',
      displayOrder: Number(dto.displayOrder || state.categories.length + 1),
      isActive: true,
      _count: { lectures: 0 },
    };
    state.categories.push(cat);
    saveState(state);
    return cat;
  },

  adminUpdateCategory(id: string, dto: any): Category {
    const state = loadState();
    const idx = state.categories.findIndex((c) => c.id === id);
    if (idx === -1) throw new Error('Category not found');
    state.categories[idx] = { ...state.categories[idx], ...dto };
    saveState(state);
    return state.categories[idx];
  },

  adminListStudents() {
    const state = loadState();
    return state.users
      .filter((u) => u.role === 'STUDENT')
      .map((u) => {
        const userOrders = state.orders.filter((o) => o.userId === u.id);
        return {
          id: u.id,
          name: u.name,
          email: u.email,
          role: u.role,
          createdAt: u.createdAt,
          studentProfile: u.studentProfile,
          _count: { orders: userOrders.length },
          orders: userOrders.filter((o) => o.status === 'PAID').map((o) => ({ totalAmount: o.totalAmount })),
        };
      });
  },

  adminListOrders(): Order[] {
    const state = loadState();
    return state.orders.map((o) => hydrateOrder(o, state));
  },

  adminVerifyOrder(orderId: string, status: OrderStatus): Order {
    const state = loadState();
    const ord = state.orders.find((o) => o.id === orderId);
    if (!ord) throw new Error('Order not found');
    ord.status = status;
    const payStatus: PaymentStatus =
      status === 'PAID' ? 'VERIFIED' : status === 'FAILED' ? 'FAILED' : 'CREATED';
    if (ord.payments[0]) {
      ord.payments[0].status = payStatus;
      ord.payments[0].verifiedAt = status === 'PAID' ? new Date().toISOString() : null;
    }
    saveState(state);
    return hydrateOrder(ord, state);
  },
};
