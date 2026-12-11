import { Injectable, NotFoundException } from '@nestjs/common';
import { Prisma } from '@prisma/client';
import { PrismaService } from '../prisma/prisma.service';

export interface LectureFilterQuery {
  category?: string;
  subject?: string;
  facultyId?: string;
  minPrice?: string;
  maxPrice?: string;
  search?: string;
  sort?: string;
  featured?: string;
  latest?: string;
}

@Injectable()
export class LecturesService {
  constructor(private readonly prisma: PrismaService) {}

  async findAll(query: LectureFilterQuery) {
    const where: Prisma.LectureWhereInput = { isActive: true };

    if (query.category?.trim() && query.category !== 'ALL') {
      const cat = query.category.trim();
      where.category = {
        OR: [{ code: cat.toUpperCase() }, { slug: cat.toLowerCase() }, { id: cat }],
      };
    }

    if (query.subject?.trim() && query.subject !== 'ALL') {
      where.subject = { contains: query.subject.trim() };
    }

    if (query.facultyId?.trim() && query.facultyId !== 'ALL') {
      where.faculty = {
        OR: [{ id: query.facultyId.trim() }, { slug: query.facultyId.trim() }],
      };
    }

    const minPrice = query.minPrice ? Number(query.minPrice) : undefined;
    const maxPrice = query.maxPrice ? Number(query.maxPrice) : undefined;
    if ((minPrice !== undefined && !Number.isNaN(minPrice)) || (maxPrice !== undefined && !Number.isNaN(maxPrice))) {
      where.price = {};
      if (minPrice !== undefined && !Number.isNaN(minPrice)) where.price.gte = minPrice;
      if (maxPrice !== undefined && !Number.isNaN(maxPrice)) where.price.lte = maxPrice;
    }

    if (query.featured === 'true') {
      where.isFeatured = true;
    }
    if (query.latest === 'true') {
      where.isLatest = true;
    }

    if (query.search?.trim()) {
      const q = query.search.trim();
      where.OR = [
        { title: { contains: q } },
        { subject: { contains: q } },
        { level: { contains: q } },
        { description: { contains: q } },
        { faculty: { name: { contains: q } } },
        { category: { code: { contains: q.toUpperCase() } } },
      ];
    }

    let orderBy: Prisma.LectureOrderByWithRelationInput[] = [{ popularityScore: 'desc' }, { createdAt: 'desc' }];
    if (query.sort === 'price_asc') {
      orderBy = [{ price: 'asc' }];
    } else if (query.sort === 'price_desc') {
      orderBy = [{ price: 'desc' }];
    } else if (query.sort === 'latest') {
      orderBy = [{ isLatest: 'desc' }, { createdAt: 'desc' }];
    }

    return this.prisma.lecture.findMany({
      where,
      orderBy,
      include: {
        category: { select: { id: true, code: true, name: true, slug: true } },
        faculty: {
          select: {
            id: true,
            name: true,
            slug: true,
            photoUrl: true,
            designation: true,
            qualifications: true,
            rating: true,
          },
        },
      },
    });
  }

  async getSubjects(category?: string) {
    const where: Prisma.LectureWhereInput = { isActive: true };
    if (category?.trim() && category !== 'ALL') {
      where.category = {
        OR: [{ code: category.trim().toUpperCase() }, { slug: category.trim().toLowerCase() }],
      };
    }
    const lectures = await this.prisma.lecture.findMany({
      where,
      select: { subject: true },
      distinct: ['subject'],
      orderBy: { subject: 'asc' },
    });
    return lectures.map((l) => l.subject);
  }

  async findOne(idOrSlug: string) {
    const lecture = await this.prisma.lecture.findFirst({
      where: {
        OR: [{ id: idOrSlug }, { slug: idOrSlug }],
      },
      include: {
        category: true,
        faculty: {
          include: {
            _count: { select: { lectures: { where: { isActive: true } } } },
          },
        },
      },
    });

    if (!lecture) {
      throw new NotFoundException(`Lecture "${idOrSlug}" not found`);
    }

    const related = await this.prisma.lecture.findMany({
      where: {
        isActive: true,
        categoryId: lecture.categoryId,
        NOT: { id: lecture.id },
      },
      take: 3,
      orderBy: { popularityScore: 'desc' },
      include: {
        category: { select: { id: true, code: true, name: true, slug: true } },
        faculty: { select: { id: true, name: true, slug: true, photoUrl: true, rating: true } },
      },
    });

    return { ...lecture, relatedLectures: related };
  }
}
