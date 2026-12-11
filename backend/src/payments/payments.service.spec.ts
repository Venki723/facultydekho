import { ConfigService } from '@nestjs/config';
import * as crypto from 'crypto';
import { OrderStatus, PaymentStatus } from '@prisma/client';
import { PaymentsService } from './payments.service';

describe('PaymentsService', () => {
  const mockPrisma = {
    order: {
      findUnique: jest.fn(),
      update: jest.fn(),
    },
    payment: {
      create: jest.fn(),
      update: jest.fn(),
      findFirst: jest.fn(),
    },
    $transaction: jest.fn(),
  } as any;

  const mockConfig = {
    get: jest.fn((key: string) => {
      if (key === 'RAZORPAY_KEY_ID') return 'rzp_test_live_sample_id';
      if (key === 'RAZORPAY_KEY_SECRET') return 'rzp_test_live_sample_secret';
      return undefined;
    }),
  } as unknown as ConfigService;

  let service: PaymentsService;

  beforeEach(() => {
    jest.clearAllMocks();
    service = new PaymentsService(mockPrisma, mockConfig);
  });

  it('verifies valid Razorpay HMAC-SHA256 signature and marks order PAID', async () => {
    const orderId = 'ord_1';
    const rzpOrderId = 'order_rzp_123';
    const rzpPaymentId = 'pay_rzp_456';
    const validSignature = crypto
      .createHmac('sha256', 'rzp_test_live_sample_secret')
      .update(`${rzpOrderId}|${rzpPaymentId}`)
      .digest('hex');

    mockPrisma.order.findUnique.mockResolvedValue({
      id: orderId,
      userId: 'user_1',
      totalAmount: 11999,
      currency: 'INR',
      razorpayOrderId: rzpOrderId,
      status: OrderStatus.PENDING,
      payments: [{ id: 'pay_rec_1', razorpayOrderId: rzpOrderId, status: PaymentStatus.CREATED }],
    });

    mockPrisma.$transaction.mockImplementation(async (cb: any) =>
      cb({
        payment: {
          update: jest.fn().mockResolvedValue({ id: 'pay_rec_1', status: PaymentStatus.VERIFIED }),
        },
        order: {
          update: jest.fn().mockResolvedValue({ id: orderId, status: OrderStatus.PAID }),
        },
      }),
    );

    const res = await service.verifyPayment('user_1', {
      orderId,
      razorpayOrderId: rzpOrderId,
      razorpayPaymentId: rzpPaymentId,
      razorpaySignature: validSignature,
      mode: 'RAZORPAY',
    });

    expect(res.verified).toBe(true);
    expect(res.order.status).toBe(OrderStatus.PAID);
  });

  it('rejects tampered Razorpay signature', async () => {
    const orderId = 'ord_1';
    const rzpOrderId = 'order_rzp_123';
    mockPrisma.order.findUnique.mockResolvedValue({
      id: orderId,
      userId: 'user_1',
      totalAmount: 11999,
      currency: 'INR',
      razorpayOrderId: rzpOrderId,
      status: OrderStatus.PENDING,
      payments: [{ id: 'pay_rec_1', razorpayOrderId: rzpOrderId, status: PaymentStatus.CREATED }],
    });
    mockPrisma.$transaction.mockImplementation(async (cb: any) =>
      cb({
        payment: {
          findFirst: jest.fn().mockResolvedValue({ id: 'pay_rec_1' }),
          update: jest.fn(),
        },
        order: { update: jest.fn() },
      }),
    );

    await expect(
      service.verifyPayment('user_1', {
        orderId,
        razorpayOrderId: rzpOrderId,
        razorpayPaymentId: 'pay_rzp_456',
        razorpaySignature: '0'.repeat(64),
        mode: 'RAZORPAY',
      }),
    ).rejects.toThrow('Payment signature verification failed');
  });
});
