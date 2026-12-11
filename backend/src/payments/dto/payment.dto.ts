import { IsOptional, IsString } from 'class-validator';

export class CreateRazorpayOrderDto {
  @IsString()
  orderId: string;
}

export class VerifyRazorpayPaymentDto {
  @IsString()
  orderId: string;

  @IsString()
  razorpayOrderId: string;

  @IsString()
  razorpayPaymentId: string;

  @IsOptional()
  @IsString()
  razorpaySignature?: string;

  @IsOptional()
  @IsString()
  method?: string;

  @IsOptional()
  @IsString()
  mode?: 'RAZORPAY' | 'TEST_SIMULATOR';
}

export class FailRazorpayPaymentDto {
  @IsString()
  orderId: string;

  @IsOptional()
  @IsString()
  razorpayOrderId?: string;

  @IsOptional()
  @IsString()
  reason?: string;
}
