import { Body, Controller, Post, UseGuards } from '@nestjs/common';
import { AuthUser, CurrentUser } from '../common/decorators/current-user.decorator';
import { JwtAuthGuard } from '../common/guards/jwt-auth.guard';
import {
  CreateRazorpayOrderDto,
  FailRazorpayPaymentDto,
  VerifyRazorpayPaymentDto,
} from './dto/payment.dto';
import { PaymentsService } from './payments.service';

@UseGuards(JwtAuthGuard)
@Controller('payments')
export class PaymentsController {
  constructor(private readonly paymentsService: PaymentsService) {}

  @Post('razorpay/create-order')
  createOrder(@CurrentUser() user: AuthUser, @Body() dto: CreateRazorpayOrderDto) {
    return this.paymentsService.createRazorpayOrder(user.id, dto);
  }

  @Post('razorpay/verify')
  verifyPayment(@CurrentUser() user: AuthUser, @Body() dto: VerifyRazorpayPaymentDto) {
    return this.paymentsService.verifyPayment(user.id, dto);
  }

  @Post('razorpay/fail')
  failPayment(@CurrentUser() user: AuthUser, @Body() dto: FailRazorpayPaymentDto) {
    return this.paymentsService.failPayment(user.id, dto);
  }
}
