import {
  Body,
  Controller,
  Delete,
  Get,
  Param,
  Patch,
  Post,
  Query,
  UseGuards,
} from '@nestjs/common';
import { OrderStatus, Role } from '@prisma/client';
import { IsEnum } from 'class-validator';
import { Roles } from '../common/decorators/roles.decorator';
import { JwtAuthGuard } from '../common/guards/jwt-auth.guard';
import { RolesGuard } from '../common/guards/roles.guard';
import { CreateCategoryDto, UpdateCategoryDto } from '../categories/dto/category.dto';
import { CreateFacultyDto, UpdateFacultyDto } from '../faculty/dto/faculty.dto';
import { CreateLectureDto, UpdateLectureDto } from '../lectures/dto/lecture.dto';
import { AdminService } from './admin.service';

class VerifyOrderPaymentDto {
  @IsEnum(OrderStatus)
  status: OrderStatus;
}

@UseGuards(JwtAuthGuard, RolesGuard)
@Roles(Role.ADMIN)
@Controller('admin')
export class AdminController {
  constructor(private readonly adminService: AdminService) {}

  @Get('overview')
  getOverview() {
    return this.adminService.getOverview();
  }

  // Faculty Management
  @Get('faculty')
  listFaculty(@Query('search') search?: string) {
    return this.adminService.listFaculty(search);
  }

  @Post('faculty')
  createFaculty(@Body() dto: CreateFacultyDto) {
    return this.adminService.createFaculty(dto);
  }

  @Patch('faculty/:id')
  updateFaculty(@Param('id') id: string, @Body() dto: UpdateFacultyDto) {
    return this.adminService.updateFaculty(id, dto);
  }

  @Delete('faculty/:id')
  deleteFaculty(@Param('id') id: string) {
    return this.adminService.deleteFaculty(id);
  }

  // Lectures Management
  @Get('lectures')
  listLectures(@Query('search') search?: string, @Query('category') category?: string) {
    return this.adminService.listLectures(search, category);
  }

  @Post('lectures')
  createLecture(@Body() dto: CreateLectureDto) {
    return this.adminService.createLecture(dto);
  }

  @Patch('lectures/:id')
  updateLecture(@Param('id') id: string, @Body() dto: UpdateLectureDto) {
    return this.adminService.updateLecture(id, dto);
  }

  @Delete('lectures/:id')
  deleteLecture(@Param('id') id: string) {
    return this.adminService.deleteLecture(id);
  }

  // Categories Management
  @Get('categories')
  listCategories() {
    return this.adminService.listCategories();
  }

  @Post('categories')
  createCategory(@Body() dto: CreateCategoryDto) {
    return this.adminService.createCategory(dto);
  }

  @Patch('categories/:id')
  updateCategory(@Param('id') id: string, @Body() dto: UpdateCategoryDto) {
    return this.adminService.updateCategory(id, dto);
  }

  @Delete('categories/:id')
  deleteCategory(@Param('id') id: string) {
    return this.adminService.deleteCategory(id);
  }

  // Students & Orders
  @Get('students')
  listStudents(@Query('search') search?: string, @Query('targetCourse') targetCourse?: string) {
    return this.adminService.listStudents(search, targetCourse);
  }

  @Get('orders')
  listOrders(@Query('search') search?: string, @Query('status') status?: string) {
    return this.adminService.listOrders(search, status);
  }

  @Patch('orders/:id/verify-payment')
  verifyOrderPayment(@Param('id') id: string, @Body() dto: VerifyOrderPaymentDto) {
    return this.adminService.verifyOrderPayment(id, dto.status);
  }
}
