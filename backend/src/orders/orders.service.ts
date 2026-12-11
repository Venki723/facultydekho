import {
  BadRequestException,
  ForbiddenException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { Role } from '@prisma/client';
import { PrismaService } from '../prisma/prisma.service';
import { CreateOrderDto } from './dto/order.dto';

@Injectable()
export class OrdersService {
  constructor(private readonly prisma: PrismaService) {}

  async create(userId: string, dto: CreateOrderDto) {
    const uniqueIds = Array.from(new Set(dto.lectureIds));
    const lectures = await this.prisma.lecture.findMany({
      where: {
        id: { in: uniqueIds },
        isActive: true,
      },
      include: {
        faculty: { select: { name: true } },
        category: { select: { code: true } },
      },
    });

    if (lectures.length !== uniqueIds.length) {
      throw new BadRequestException('One or more selected lectures are unavailable');
    }

    const user = await this.prisma.user.findUnique({
      where: { id: userId },
      include: { studentProfile: true },
    });

    if (!user) {
      throw new NotFoundException('User not found');
    }

    const totalAmount = lectures.reduce((sum, lec) => sum + lec.price, 0);
    const randomSuffix = Math.floor(1000 + Math.random() * 9000);
    const orderNumber = `FD-${new Date().getFullYear()}-${Date.now().toString().slice(-4)}${randomSuffix}`;

    const order = await this.prisma.order.create({
      data: {
        orderNumber,
        userId,
        totalAmount,
        currency: 'INR',
        billingName: dto.billingName?.trim() || user.name,
        billingEmail: dto.billingEmail?.trim() || user.email,
        billingPhone: dto.billingPhone?.trim() || user.studentProfile?.phone || null,
        items: {
          create: lectures.map((lec) => ({
            lectureId: lec.id,
            priceAtPurchase: lec.price,
            lectureTitle: lec.title,
            facultyName: lec.faculty.name,
            categoryCode: lec.category.code,
          })),
        },
      },
      include: {
        items: {
          include: {
            lecture: {
              select: {
                id: true,
                slug: true,
                thumbnailUrl: true,
                subject: true,
                level: true,
                durationHours: true,
                validityMonths: true,
                deliveryMode: true,
              },
            },
          },
        },
        payments: true,
      },
    });

    return order;
  }

  async findMyOrders(userId: string) {
    return this.prisma.order.findMany({
      where: { userId },
      include: {
        items: {
          include: {
            lecture: {
              select: {
                id: true,
                slug: true,
                thumbnailUrl: true,
                subject: true,
                level: true,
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
  }

  async findOne(orderId: string, requesterId: string, requesterRole: Role) {
    const order = await this.prisma.order.findFirst({
      where: {
        OR: [{ id: orderId }, { orderNumber: orderId }],
      },
      include: {
        user: { select: { id: true, name: true, email: true } },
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
        },
      },
    });

    if (!order) {
      throw new NotFoundException('Order not found');
    }

    if (requesterRole !== Role.ADMIN && order.userId !== requesterId) {
      throw new ForbiddenException('You can only view your own orders');
    }

    return order;
  }
}
