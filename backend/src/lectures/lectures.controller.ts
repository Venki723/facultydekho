import { Controller, Get, Param, Query } from '@nestjs/common';
import { LecturesService } from './lectures.service';

@Controller('lectures')
export class LecturesController {
  constructor(private readonly lecturesService: LecturesService) {}

  @Get()
  findAll(
    @Query('category') category?: string,
    @Query('subject') subject?: string,
    @Query('facultyId') facultyId?: string,
    @Query('minPrice') minPrice?: string,
    @Query('maxPrice') maxPrice?: string,
    @Query('search') search?: string,
    @Query('sort') sort?: string,
    @Query('featured') featured?: string,
    @Query('latest') latest?: string,
  ) {
    return this.lecturesService.findAll({
      category,
      subject,
      facultyId,
      minPrice,
      maxPrice,
      search,
      sort,
      featured,
      latest,
    });
  }

  @Get('subjects')
  getSubjects(@Query('category') category?: string) {
    return this.lecturesService.getSubjects(category);
  }

  @Get(':idOrSlug')
  findOne(@Param('idOrSlug') idOrSlug: string) {
    return this.lecturesService.findOne(idOrSlug);
  }
}
