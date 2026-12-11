import { Injectable, NotFoundException } from '@nestjs/common';
import { OrderStatus } from '@prisma/client';
import { PrismaService } from '../prisma/prisma.service';
import { UpdateProfileDto } from './dto/update-profile.dto';

@Injectable()
export class StudentsService {
  constructor(private readonly prisma: PrismaService) {}

  async getProfile(userId: string) {
    const user = await this.prisma.user.findUnique({
      where: { id: userId },
      select: {
        id: true,
        email: true,
        name: true,
        role: true,
        createdAt: true,
        studentProfile: true,
      },
    });
    if (!user) throw new NotFoundException('Student account not found');
    return user;
  }

  async updateProfile(userId: string, dto: UpdateProfileDto) {
    const user = await this.prisma.user.findUnique({ where: { id: userId } });
    if (!user) throw new NotFoundException('Student account not found');

    const updated = await this.prisma.user.update({
      where: { id: userId },
      data: {
        name: dto.name ? dto.name.trim() : undefined,
        studentProfile: {
          upsert: {
            create: {
              phone: dto.phone ?? null,
              city: dto.city ?? null,
              state: dto.state ?? null,
              targetCourse: dto.targetCourse ?? 'CA',
              attemptYear: dto.attemptYear ?? 'Nov 2026',
            },
            update: {
              phone: dto.phone,
              city: dto.city,
              state: dto.state,
              targetCourse: dto.targetCourse,
              attemptYear: dto.attemptYear,
            },
          },
        },
      },
      select: {
        id: true,
        email: true,
        name: true,
        role: true,
        createdAt: true,
        studentProfile: true,
      },
    });

    return updated;
  }

  async getDashboard(userId: string) {
    const orders = await this.prisma.order.findMany({
      where: { userId },
      include: {
        items: {
          include: {
            lecture: {
              include: {
                faculty: { select: { id: true, name: true, slug: true, photoUrl: true } },
                category: { select: { id: true, code: true, name: true, slug: true } },
              },
            },
          },
        },
        payments: {
          orderBy: { createdAt: 'desc' },
          take: 1,
        },
      },
      orderBy: { createdAt: 'desc' },
    });

    const totalOrders = orders.length;
    const successfulPayments = orders.filter((o) => o.status === OrderStatus.PAID).length;
    const pendingPayments = orders.filter((o) => o.status === OrderStatus.PENDING).length;
    const totalSpent = orders
      .filter((o) => o.status === OrderStatus.PAID)
      .reduce((acc, o) => acc + o.totalAmount, 0);

    const recentPurchases = orders.slice(0, 5);

    const purchasedMap = new Map<string, unknown>();
    for (const order of orders.filter((o) => o.status === OrderStatus.PAID)) {
      for (const item of order.items) {
        if (!purchasedMap.has(item.lectureId)) {
          purchasedMap.set(item.lectureId, {
            orderId: order.id,
            orderNumber: order.orderNumber,
            purchasedAt: order.createdAt,
            priceAtPurchase: item.priceAtPurchase,
            lecture: item.lecture,
          });
        }
      }
    }

    return {
      stats: {
        totalOrders,
        successfulPayments,
        pendingPayments,
        totalSpent,
      },
      recentPurchases,
      purchasedLectures: Array.from(purchasedMap.values()),
    };
  }

  async getPurchasedLectures(userId: string) {
    const paidOrders = await this.prisma.order.findMany({
      where: { userId, status: OrderStatus.PAID },
      include: {
        items: {
          include: {
            lecture: {
              include: {
                faculty: { select: { id: true, name: true, slug: true, photoUrl: true } },
                category: { select: { id: true, code: true, name: true, slug: true } },
              },
            },
          },
        },
      },
      orderBy: { createdAt: 'desc' },
    });

    const list: unknown[] = [];
    const seen = new Set<string>();
    for (const order of paidOrders) {
      for (const item of order.items) {
        if (!seen.has(item.lectureId)) {
          seen.add(item.lectureId);
          list.push({
            orderId: order.id,
            orderNumber: order.orderNumber,
            purchasedAt: order.createdAt,
            priceAtPurchase: item.priceAtPurchase,
            lecture: item.lecture,
          });
        }
      }
    }
    return list;
  }
}
