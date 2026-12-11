import {
  BadRequestException,
  ForbiddenException,
  Injectable,
  Logger,
  NotFoundException,
} from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { OrderStatus, PaymentStatus } from '@prisma/client';
import * as crypto from 'crypto';
import Razorpay from 'razorpay';
import { PrismaService } from '../prisma/prisma.service';
import {
  CreateRazorpayOrderDto,
  FailRazorpayPaymentDto,
  VerifyRazorpayPaymentDto,
} from './dto/payment.dto';

@Injectable()
export class PaymentsService {
  private readonly logger = new Logger(PaymentsService.name);

  constructor(
    private readonly prisma: PrismaService,
    private readonly configService: ConfigService,
  ) {}

  private getKeyPair() {
    const keyId = this.configService.get<string>('RAZORPAY_KEY_ID') || 'rzp_test_facultydekho_demo';
    const keySecret =
      this.configService.get<string>('RAZORPAY_KEY_SECRET') || 'rzp_test_secret_facultydekho_demo';

    const isPlaceholder =
      keyId.includes('YourTestKeyId') ||
      keyId.includes('facultydekho_demo') ||
      keySecret.includes('YourRazorpayTestKeySecret') ||
      keySecret.includes('facultydekho_demo');

    return { keyId, keySecret, isPlaceholder };
  }

  async createRazorpayOrder(userId: string, dto: CreateRazorpayOrderDto) {
    const order = await this.prisma.order.findUnique({
      where: { id: dto.orderId },
    });

    if (!order) {
      throw new NotFoundException('Order not found');
    }
    if (order.userId !== userId) {
      throw new ForbiddenException('You do not own this order');
    }
    if (order.status === OrderStatus.PAID) {
      throw new BadRequestException('This order has already been paid');
    }

    const { keyId, keySecret, isPlaceholder } = this.getKeyPair();
    const amountInPaise = order.totalAmount * 100;

    let razorpayOrderId: string;
    let isTestSimulator = isPlaceholder;

    if (!isPlaceholder) {
      try {
        const instance = new Razorpay({ key_id: keyId, key_secret: keySecret });
        const rzpOrder = await instance.orders.create({
          amount: amountInPaise,
          currency: order.currency,
          receipt: order.orderNumber,
          notes: {
            orderId: order.id,
            orderNumber: order.orderNumber,
          },
        });
        razorpayOrderId = rzpOrder.id;
      } catch (err) {
        this.logger.warn(
          `Razorpay API call failed; falling back to Test Mode Simulator: ${(err as Error).message}`,
        );
        isTestSimulator = true;
        razorpayOrderId = `order_test_${crypto.randomBytes(8).toString('hex')}`;
      }
    } else {
      razorpayOrderId = `order_test_${crypto.randomBytes(8).toString('hex')}`;
    }

    await this.prisma.$transaction(async (tx) => {
      await tx.order.update({
        where: { id: order.id },
        data: { razorpayOrderId },
      });

      await tx.payment.create({
        data: {
          orderId: order.id,
          razorpayOrderId,
          amount: order.totalAmount,
          currency: order.currency,
          status: PaymentStatus.CREATED,
          method: isTestSimulator ? 'Test Simulator' : 'Razorpay Checkout',
        },
      });
    });

    return {
      orderId: order.id,
      orderNumber: order.orderNumber,
      razorpayOrderId,
      amount: order.totalAmount,
      amountInPaise,
      currency: order.currency,
      keyId,
      isTestSimulator,
      prefill: {
        name: order.billingName,
        email: order.billingEmail,
        contact: order.billingPhone,
      },
    };
  }

  async verifyPayment(userId: string, dto: VerifyRazorpayPaymentDto) {
    const order = await this.prisma.order.findUnique({
      where: { id: dto.orderId },
      include: { payments: { orderBy: { createdAt: 'desc' } } },
    });

    if (!order) {
      throw new NotFoundException('Order not found');
    }
    if (order.userId !== userId) {
      throw new ForbiddenException('You do not own this order');
    }

    if (order.razorpayOrderId !== dto.razorpayOrderId) {
      throw new BadRequestException('Razorpay order ID mismatch');
    }

    const { keySecret, isPlaceholder } = this.getKeyPair();
    const expectedSignature = crypto
      .createHmac('sha256', keySecret)
      .update(`${dto.razorpayOrderId}|${dto.razorpayPaymentId}`)
      .digest('hex');

    let finalSignature = dto.razorpaySignature || '';
    const isSimulatorAllowed =
      dto.mode === 'TEST_SIMULATOR' && (isPlaceholder || process.env.NODE_ENV !== 'production');

    if (isSimulatorAllowed) {
      // In demo/test simulator mode without live merchant credentials, server signs & verifies
      finalSignature = expectedSignature;
    } else {
      if (!dto.razorpaySignature) {
        throw new BadRequestException('Missing Razorpay payment signature');
      }
      const sigBuf = Buffer.from(dto.razorpaySignature, 'utf8');
      const expBuf = Buffer.from(expectedSignature, 'utf8');
      if (sigBuf.length !== expBuf.length || !crypto.timingSafeEqual(sigBuf, expBuf)) {
        await this.markPaymentFailed(order.id, dto.razorpayOrderId, 'Invalid payment signature');
        throw new BadRequestException('Payment signature verification failed');
      }
    }

    const verifiedAt = new Date();
    const updatedOrder = await this.prisma.$transaction(async (tx) => {
      const latestPayment = order.payments.find(
        (p) => p.razorpayOrderId === dto.razorpayOrderId,
      );

      if (latestPayment) {
        await tx.payment.update({
          where: { id: latestPayment.id },
          data: {
            razorpayPaymentId: dto.razorpayPaymentId,
            razorpaySignature: finalSignature,
            status: PaymentStatus.VERIFIED,
            method: dto.method || (isSimulatorAllowed ? 'Test Mode UPI/Card' : 'Razorpay'),
            verifiedAt,
          },
        });
      } else {
        await tx.payment.create({
          data: {
            orderId: order.id,
            razorpayOrderId: dto.razorpayOrderId,
            razorpayPaymentId: dto.razorpayPaymentId,
            razorpaySignature: finalSignature,
            amount: order.totalAmount,
            currency: order.currency,
            status: PaymentStatus.VERIFIED,
            method: dto.method || 'Razorpay',
            verifiedAt,
          },
        });
      }

      return tx.order.update({
        where: { id: order.id },
        data: { status: OrderStatus.PAID },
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
          payments: { orderBy: { createdAt: 'desc' } },
        },
      });
    });

    return {
      verified: true,
      message: 'Payment verified and order confirmed successfully',
      order: updatedOrder,
    };
  }

  private async markPaymentFailed(orderId: string, razorpayOrderId: string | undefined, reason: string) {
    await this.prisma.$transaction(async (tx) => {
      if (razorpayOrderId) {
        const payment = await tx.payment.findFirst({
          where: { orderId, razorpayOrderId },
          orderBy: { createdAt: 'desc' },
        });
        if (payment) {
          await tx.payment.update({
            where: { id: payment.id },
            data: { status: PaymentStatus.FAILED, failureReason: reason },
          });
        }
      }
      await tx.order.update({
        where: { id: orderId },
        data: { status: OrderStatus.FAILED },
      });
    });
  }

  async failPayment(userId: string, dto: FailRazorpayPaymentDto) {
    const order = await this.prisma.order.findUnique({ where: { id: dto.orderId } });
    if (!order) throw new NotFoundException('Order not found');
    if (order.userId !== userId) throw new ForbiddenException('You do not own this order');

    if (order.status === OrderStatus.PAID) {
      throw new BadRequestException('Order is already paid');
    }

    await this.markPaymentFailed(
      order.id,
      dto.razorpayOrderId || order.razorpayOrderId || undefined,
      dto.reason || 'Payment cancelled or declined in test checkout',
    );

    return { updated: true, status: OrderStatus.FAILED };
  }
}
