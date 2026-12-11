import { Body, Controller, Get, Patch, UseGuards } from '@nestjs/common';
import { AuthUser, CurrentUser } from '../common/decorators/current-user.decorator';
import { JwtAuthGuard } from '../common/guards/jwt-auth.guard';
import { UpdateProfileDto } from './dto/update-profile.dto';
import { StudentsService } from './students.service';

@UseGuards(JwtAuthGuard)
@Controller('students')
export class StudentsController {
  constructor(private readonly studentsService: StudentsService) {}

  @Get('dashboard')
  getDashboard(@CurrentUser() user: AuthUser) {
    return this.studentsService.getDashboard(user.id);
  }

  @Get('profile')
  getProfile(@CurrentUser() user: AuthUser) {
    return this.studentsService.getProfile(user.id);
  }

  @Patch('profile')
  updateProfile(@CurrentUser() user: AuthUser, @Body() dto: UpdateProfileDto) {
    return this.studentsService.updateProfile(user.id, dto);
  }

  @Get('purchased-lectures')
  getPurchasedLectures(@CurrentUser() user: AuthUser) {
    return this.studentsService.getPurchasedLectures(user.id);
  }
}
