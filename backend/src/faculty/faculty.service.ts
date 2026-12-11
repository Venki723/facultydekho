import { Injectable, NotFoundException } from '@nestjs/common';
import { Prisma } from '@prisma/client';
import { PrismaService } from '../prisma/prisma.service';

@Injectable()
export class FacultyService {
  constructor(private readonly prisma: PrismaService) {}

  async findAll(query: { featured?: string; category?: string; search?: string }) {
    const where: Prisma.FacultyWhereInput = { isActive: true };

    if (query.featured === 'true') {
      where.featured = true;
    }

    if (query.search?.trim()) {
      const q = query.search.trim();
      where.OR = [
        { name: { contains: q } },
        { subjects: { contains: q } },
        { qualifications: { contains: q } },
        { designation: { contains: q } },
      ];
    }

    if (query.category?.trim()) {
      const cat = query.category.trim().toUpperCase();
      where.lectures = {
        some: {
          isActive: true,
          category: {
            OR: [{ code: cat }, { slug: cat.toLowerCase() }],
          },
        },
      };
    }

    return this.prisma.faculty.findMany({
      where,
      orderBy: [{ featured: 'desc' }, { rating: 'desc' }, { studentsTaught: 'desc' }],
      include: {
        _count: {
          select: { lectures: { where: { isActive: true } } },
        },
      },
    });
  }

  async findOne(idOrSlug: string) {
    const faculty = await this.prisma.faculty.findFirst({
      where: {
        OR: [{ id: idOrSlug }, { slug: idOrSlug }],
      },
      include: {
        lectures: {
          where: { isActive: true },
          include: {
            category: { select: { id: true, code: true, name: true, slug: true } },
          },
          orderBy: { popularityScore: 'desc' },
        },
      },
    });

    if (!faculty) {
      throw new NotFoundException(`Faculty "${idOrSlug}" not found`);
    }

    return faculty;
  }
}
