import { Controller, Get, Param, Query } from '@nestjs/common';
import { FacultyService } from './faculty.service';

@Controller('faculty')
export class FacultyController {
  constructor(private readonly facultyService: FacultyService) {}

  @Get()
  findAll(
    @Query('featured') featured?: string,
    @Query('category') category?: string,
    @Query('search') search?: string,
  ) {
    return this.facultyService.findAll({ featured, category, search });
  }

  @Get(':idOrSlug')
  findOne(@Param('idOrSlug') idOrSlug: string) {
    return this.facultyService.findOne(idOrSlug);
  }
}
