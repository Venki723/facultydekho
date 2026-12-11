export type UserRole = 'STUDENT' | 'ADMIN';
export type OrderStatus = 'PENDING' | 'PAID' | 'FAILED' | 'CANCELLED';
export type PaymentStatus = 'CREATED' | 'VERIFIED' | 'FAILED';

export interface StudentProfile {
  id: string;
  userId: string;
  phone?: string | null;
  city?: string | null;
  state?: string | null;
  targetCourse?: string | null;
  attemptYear?: string | null;
}

export interface User {
  id: string;
  email: string;
  name: string;
  role: UserRole;
  createdAt: string;
  studentProfile?: StudentProfile | null;
}

export interface Category {
  id: string;
  name: string;
  code: string;
  slug: string;
  description: string;
  tagline?: string | null;
  displayOrder: number;
  isActive: boolean;
  _count?: {
    lectures: number;
  };
}

export interface Faculty {
  id: string;
  name: string;
  slug: string;
  photoUrl: string;
  designation: string;
  qualifications: string;
  subjects: string;
  bio: string;
  experienceYears: number;
  rating: number;
  studentsTaught: number;
  featured: boolean;
  isActive: boolean;
  _count?: {
    lectures: number;
  };
  lectures?: Lecture[];
}

export interface Lecture {
  id: string;
  title: string;
  slug: string;
  description: string;
  subject: string;
  level: string;
  durationHours: number;
  validityMonths: number;
  viewsAllowed: string;
  language: string;
  deliveryMode: string;
  price: number;
  mrp: number;
  thumbnailUrl: string;
  popularityScore: number;
  isFeatured: boolean;
  isLatest: boolean;
  isActive: boolean;
  categoryId: string;
  facultyId: string;
  category: {
    id: string;
    code: string;
    name: string;
    slug: string;
  };
  faculty: {
    id: string;
    name: string;
    slug: string;
    photoUrl: string;
    designation?: string;
    qualifications?: string;
    rating?: number;
  };
  relatedLectures?: Lecture[];
}

export interface OrderItem {
  id: string;
  orderId: string;
  lectureId: string;
  priceAtPurchase: number;
  lectureTitle: string;
  facultyName: string;
  categoryCode: string;
  lecture?: Partial<Lecture>;
}

export interface Payment {
  id: string;
  orderId: string;
  razorpayOrderId: string;
  razorpayPaymentId?: string | null;
  razorpaySignature?: string | null;
  amount: number;
  currency: string;
  status: PaymentStatus;
  method?: string | null;
  verifiedAt?: string | null;
  failureReason?: string | null;
  createdAt: string;
}

export interface Order {
  id: string;
  orderNumber: string;
  userId: string;
  totalAmount: number;
  currency: string;
  status: OrderStatus;
  razorpayOrderId?: string | null;
  billingName?: string | null;
  billingEmail?: string | null;
  billingPhone?: string | null;
  createdAt: string;
  user?: { id: string; name: string; email: string };
  items: OrderItem[];
  payments: Payment[];
}

export interface PurchasedLectureEntry {
  orderId: string;
  orderNumber: string;
  purchasedAt: string;
  priceAtPurchase: number;
  lecture: Lecture;
}

export interface StudentDashboardData {
  stats: {
    totalOrders: number;
    successfulPayments: number;
    pendingPayments: number;
    totalSpent: number;
  };
  recentPurchases: Order[];
  purchasedLectures: PurchasedLectureEntry[];
}

export interface AdminOverviewData {
  totalStudents: number;
  totalFaculty: number;
  totalLectures: number;
  totalOrders: number;
  totalRevenue: number;
  paidOrdersCount: number;
  pendingOrdersCount: number;
  recentOrders: Order[];
}

export interface RazorpayOrderInit {
  orderId: string;
  orderNumber: string;
  razorpayOrderId: string;
  amount: number;
  amountInPaise: number;
  currency: string;
  keyId: string;
  isTestSimulator: boolean;
  prefill?: {
    name?: string | null;
    email?: string | null;
    contact?: string | null;
  };
}
