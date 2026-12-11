import {
  BadRequestException,
  ConflictException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { OrderStatus, PaymentStatus, Prisma, Role } from '@prisma/client';
import { CreateCategoryDto, UpdateCategoryDto } from '../categories/dto/category.dto';
import { CreateFacultyDto, UpdateFacultyDto } from '../faculty/dto/faculty.dto';
import { CreateLectureDto, UpdateLectureDto } from '../lectures/dto/lecture.dto';
import { PrismaService } from '../prisma/prisma.service';

function slugify(text: string): string {
  return text
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9\s-]/g, '')
    .replace(/\s+/g, '-')
    .replace(/-+/g, '-');
}

@Injectable()
export class AdminService {
  constructor(private readonly prisma: PrismaService) {}

  async getOverview() {
    const [
      totalStudents,
      totalFaculty,
      totalLectures,
      totalOrders,
      paidOrders,
      pendingOrders,
      recentOrders,
    ] = await Promise.all([
      this.prisma.user.count({ where: { role: Role.STUDENT } }),
      this.prisma.faculty.count(),
      this.prisma.lecture.count(),
      this.prisma.order.count(),
      this.prisma.order.findMany({
        where: { status: OrderStatus.PAID },
        select: { totalAmount: true },
      }),
      this.prisma.order.count({ where: { status: OrderStatus.PENDING } }),
      this.prisma.order.findMany({
        take: 6,
        orderBy: { createdAt: 'desc' },
        include: {
          user: { select: { id: true, name: true, email: true } },
          items: true,
          payments: { take: 1, orderBy: { createdAt: 'desc' } },
        },
      }),
    ]);

    const totalRevenue = paidOrders.reduce((acc, o) => acc + o.totalAmount, 0);

    return {
      totalStudents,
      totalFaculty,
      totalLectures,
      totalOrders,
      totalRevenue,
      paidOrdersCount: paidOrders.length,
      pendingOrdersCount: pendingOrders,
      recentOrders,
    };
  }

  // ---- Faculty CRUD ----
  async listFaculty(search?: string) {
    const where: Prisma.FacultyWhereInput = {};
    if (search?.trim()) {
      const q = search.trim();
      where.OR = [
        { name: { contains: q } },
        { subjects: { contains: q } },
        { qualifications: { contains: q } },
      ];
    }
    return this.prisma.faculty.findMany({
      where,
      orderBy: { createdAt: 'desc' },
      include: { _count: { select: { lectures: true } } },
    });
  }

  async createFaculty(dto: CreateFacultyDto) {
    const baseSlug = slugify(dto.slug || dto.name);
    const existingSlug = await this.prisma.faculty.findUnique({ where: { slug: baseSlug } });
    const slug = existingSlug ? `${baseSlug}-${Date.now().toString().slice(-4)}` : baseSlug;

    return this.prisma.faculty.create({
      data: {
        name: dto.name.trim(),
        slug,
        photoUrl: dto.photoUrl?.trim() || '/images/faculty/faculty-1.svg',
        designation: dto.designation.trim(),
        qualifications: dto.qualifications.trim(),
        subjects: dto.subjects.trim(),
        bio: dto.bio.trim(),
        experienceYears: dto.experienceYears ?? 8,
        rating: dto.rating ?? 4.8,
        studentsTaught: dto.studentsTaught ?? 5000,
        featured: dto.featured ?? false,
      },
      include: { _count: { select: { lectures: true } } },
    });
  }

  async updateFaculty(id: string, dto: UpdateFacultyDto) {
    const existing = await this.prisma.faculty.findUnique({ where: { id } });
    if (!existing) throw new NotFoundException('Faculty not found');

    return this.prisma.faculty.update({
      where: { id },
      data: {
        name: dto.name?.trim(),
        photoUrl: dto.photoUrl?.trim(),
        designation: dto.designation?.trim(),
        qualifications: dto.qualifications?.trim(),
        subjects: dto.subjects?.trim(),
        bio: dto.bio?.trim(),
        experienceYears: dto.experienceYears,
        rating: dto.rating,
        studentsTaught: dto.studentsTaught,
        featured: dto.featured,
        isActive: dto.isActive,
      },
      include: { _count: { select: { lectures: true } } },
    });
  }

  async deleteFaculty(id: string) {
    const existing = await this.prisma.faculty.findUnique({
      where: { id },
      include: { _count: { select: { lectures: true } } },
    });
    if (!existing) throw new NotFoundException('Faculty not found');
    if (existing._count.lectures > 0) {
      throw new ConflictException(
        `Cannot delete faculty with ${existing._count.lectures} linked lectures. Reassign or delete those lectures first.`,
      );
    }
    await this.prisma.faculty.delete({ where: { id } });
    return { deleted: true, id };
  }

  // ---- Lectures CRUD ----
  async listLectures(search?: string, category?: string) {
    const where: Prisma.LectureWhereInput = {};
    if (category?.trim() && category !== 'ALL') {
      where.category = { code: category.trim().toUpperCase() };
    }
    if (search?.trim()) {
      const q = search.trim();
      where.OR = [
        { title: { contains: q } },
        { subject: { contains: q } },
        { level: { contains: q } },
        { faculty: { name: { contains: q } } },
      ];
    }

    return this.prisma.lecture.findMany({
      where,
      orderBy: { createdAt: 'desc' },
      include: {
        category: { select: { id: true, code: true, name: true, slug: true } },
        faculty: { select: { id: true, name: true, slug: true, photoUrl: true } },
      },
    });
  }

  async createLecture(dto: CreateLectureDto) {
    const baseSlug = slugify(dto.slug || dto.title);
    const existingSlug = await this.prisma.lecture.findUnique({ where: { slug: baseSlug } });
    const slug = existingSlug ? `${baseSlug}-${Date.now().toString().slice(-4)}` : baseSlug;

    return this.prisma.lecture.create({
      data: {
        title: dto.title.trim(),
        slug,
        description: dto.description.trim(),
        subject: dto.subject.trim(),
        level: dto.level.trim(),
        durationHours: dto.durationHours ?? 120,
        validityMonths: dto.validityMonths ?? 9,
        viewsAllowed: dto.viewsAllowed?.trim() || '1.8x Views',
        language: dto.language?.trim() || 'Hindi + English (Hinglish)',
        deliveryMode: dto.deliveryMode?.trim() || 'Google Drive / Pen Drive',
        price: dto.price,
        mrp: dto.mrp ?? Math.round(dto.price * 1.25),
        thumbnailUrl: dto.thumbnailUrl?.trim() || '/images/lectures/ca-fr.svg',
        popularityScore: dto.popularityScore ?? 85,
        isFeatured: dto.isFeatured ?? false,
        isLatest: dto.isLatest ?? true,
        categoryId: dto.categoryId,
        facultyId: dto.facultyId,
      },
      include: {
        category: { select: { id: true, code: true, name: true, slug: true } },
        faculty: { select: { id: true, name: true, slug: true, photoUrl: true } },
      },
    });
  }

  async updateLecture(id: string, dto: UpdateLectureDto) {
    const existing = await this.prisma.lecture.findUnique({ where: { id } });
    if (!existing) throw new NotFoundException('Lecture not found');

    return this.prisma.lecture.update({
      where: { id },
      data: {
        title: dto.title?.trim(),
        description: dto.description?.trim(),
        subject: dto.subject?.trim(),
        level: dto.level?.trim(),
        durationHours: dto.durationHours,
        validityMonths: dto.validityMonths,
        viewsAllowed: dto.viewsAllowed?.trim(),
        language: dto.language?.trim(),
        deliveryMode: dto.deliveryMode?.trim(),
        price: dto.price,
        mrp: dto.mrp,
        thumbnailUrl: dto.thumbnailUrl?.trim(),
        popularityScore: dto.popularityScore,
        isFeatured: dto.isFeatured,
        isLatest: dto.isLatest,
        isActive: dto.isActive,
        categoryId: dto.categoryId,
        facultyId: dto.facultyId,
      },
      include: {
        category: { select: { id: true, code: true, name: true, slug: true } },
        faculty: { select: { id: true, name: true, slug: true, photoUrl: true } },
      },
    });
  }

  async deleteLecture(id: string) {
    const existing = await this.prisma.lecture.findUnique({
      where: { id },
      include: { _count: { select: { orderItems: true } } },
    });
    if (!existing) throw new NotFoundException('Lecture not found');
    if (existing._count.orderItems > 0) {
      // Soft-deactivate when historical orders reference this lecture
      return this.prisma.lecture.update({
        where: { id },
        data: { isActive: false },
      });
    }
    await this.prisma.lecture.delete({ where: { id } });
    return { deleted: true, id };
  }

  // ---- Categories CRUD ----
  async listCategories() {
    return this.prisma.category.findMany({
      orderBy: { displayOrder: 'asc' },
      include: { _count: { select: { lectures: true } } },
    });
  }

  async createCategory(dto: CreateCategoryDto) {
    const code = dto.code.trim().toUpperCase();
    const slug = slugify(dto.slug || code);
    const existing = await this.prisma.category.findFirst({
      where: { OR: [{ code }, { slug }] },
    });
    if (existing) {
      throw new ConflictException('Category code or slug already exists');
    }

    return this.prisma.category.create({
      data: {
        name: dto.name.trim(),
        code,
        slug,
        description: dto.description.trim(),
        tagline: dto.tagline?.trim() || null,
        displayOrder: dto.displayOrder ?? 10,
      },
      include: { _count: { select: { lectures: true } } },
    });
  }

  async updateCategory(id: string, dto: UpdateCategoryDto) {
    const existing = await this.prisma.category.findUnique({ where: { id } });
    if (!existing) throw new NotFoundException('Category not found');

    return this.prisma.category.update({
      where: { id },
      data: {
        name: dto.name?.trim(),
        code: dto.code?.trim().toUpperCase(),
        slug: dto.slug ? slugify(dto.slug) : undefined,
        description: dto.description?.trim(),
        tagline: dto.tagline?.trim(),
        displayOrder: dto.displayOrder,
        isActive: dto.isActive,
      },
      include: { _count: { select: { lectures: true } } },
    });
  }

  async deleteCategory(id: string) {
    const existing = await this.prisma.category.findUnique({
      where: { id },
      include: { _count: { select: { lectures: true } } },
    });
    if (!existing) throw new NotFoundException('Category not found');
    if (existing._count.lectures > 0) {
      throw new ConflictException(
        `Cannot delete category with ${existing._count.lectures} linked lectures.`,
      );
    }
    await this.prisma.category.delete({ where: { id } });
    return { deleted: true, id };
  }

  // ---- Students & Orders ----
  async listStudents(search?: string, targetCourse?: string) {
    const where: Prisma.UserWhereInput = { role: Role.STUDENT };
    if (search?.trim()) {
      const q = search.trim();
      where.OR = [
        { name: { contains: q } },
        { email: { contains: q } },
        { studentProfile: { city: { contains: q } } },
        { studentProfile: { phone: { contains: q } } },
      ];
    }
    if (targetCourse?.trim() && targetCourse !== 'ALL') {
      where.studentProfile = { targetCourse: targetCourse.trim().toUpperCase() };
    }

    return this.prisma.user.findMany({
      where,
      orderBy: { createdAt: 'desc' },
      select: {
        id: true,
        name: true,
        email: true,
        role: true,
        createdAt: true,
        studentProfile: true,
        _count: { select: { orders: true } },
        orders: {
          where: { status: OrderStatus.PAID },
          select: { totalAmount: true },
        },
      },
    });
  }

  async listOrders(search?: string, status?: string) {
    const where: Prisma.OrderWhereInput = {};
    if (status?.trim() && status !== 'ALL') {
      if (Object.values(OrderStatus).includes(status as OrderStatus)) {
        where.status = status as OrderStatus;
      }
    }
    if (search?.trim()) {
      const q = search.trim();
      where.OR = [
        { orderNumber: { contains: q } },
        { razorpayOrderId: { contains: q } },
        { billingName: { contains: q } },
        { billingEmail: { contains: q } },
        { user: { name: { contains: q } } },
        { user: { email: { contains: q } } },
      ];
    }

    return this.prisma.order.findMany({
      where,
      orderBy: { createdAt: 'desc' },
      include: {
        user: { select: { id: true, name: true, email: true } },
        items: true,
        payments: { orderBy: { createdAt: 'desc' } },
      },
    });
  }

  async verifyOrderPayment(orderId: string, status: OrderStatus) {
    const order = await this.prisma.order.findUnique({
      where: { id: orderId },
      include: { payments: { orderBy: { createdAt: 'desc' } } },
    });
    if (!order) throw new NotFoundException('Order not found');
    if (!Object.values(OrderStatus).includes(status)) {
      throw new BadRequestException('Invalid order status');
    }

    return this.prisma.$transaction(async (tx) => {
      const latestPayment = order.payments[0];
      const paymentStatus =
        status === OrderStatus.PAID
          ? PaymentStatus.VERIFIED
          : status === OrderStatus.FAILED
            ? PaymentStatus.FAILED
            : PaymentStatus.CREATED;

      if (latestPayment) {
        await tx.payment.update({
          where: { id: latestPayment.id },
          data: {
            status: paymentStatus,
            verifiedAt: status === OrderStatus.PAID ? new Date() : null,
            razorpayPaymentId:
              status === OrderStatus.PAID && !latestPayment.razorpayPaymentId
                ? `pay_admin_verified_${Date.now()}`
                : latestPayment.razorpayPaymentId,
          },
        });
      }

      return tx.order.update({
        where: { id: orderId },
        data: { status },
        include: {
          user: { select: { id: true, name: true, email: true } },
          items: true,
          payments: { orderBy: { createdAt: 'desc' } },
        },
      });
    });
  }
}
