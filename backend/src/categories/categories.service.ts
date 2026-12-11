import { Injectable, NotFoundException } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';

@Injectable()
export class CategoriesService {
  constructor(private readonly prisma: PrismaService) {}

  async findAll() {
    return this.prisma.category.findMany({
      where: { isActive: true },
      orderBy: { displayOrder: 'asc' },
      include: {
        _count: {
          select: { lectures: { where: { isActive: true } } },
        },
      },
    });
  }

  async findBySlug(slugOrCode: string) {
    const category = await this.prisma.category.findFirst({
      where: {
        OR: [
          { slug: slugOrCode.toLowerCase() },
          { code: slugOrCode.toUpperCase() },
          { id: slugOrCode },
        ],
      },
      include: {
        _count: {
          select: { lectures: { where: { isActive: true } } },
        },
      },
    });
    if (!category) {
      throw new NotFoundException(`Category "${slugOrCode}" not found`);
    }
    return category;
  }
}
