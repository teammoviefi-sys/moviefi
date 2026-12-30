import { Injectable, NotFoundException } from '@nestjs/common';
import { PrismaService } from '../database/prisma.service';

@Injectable()
export class MoviesService {
  constructor(private prisma: PrismaService) {}

  async getMovieById(id: string) {
    const movie = await this.prisma.movie.findUnique({
      where: { id },
      include: {
        _count: {
          select: { favorites: true },
        },
      },
    });

    if (!movie) {
      throw new NotFoundException('Movie not found');
    }

    return movie;
  }

  async getAllMovies(skip = 0, take = 20) {
    return this.prisma.movie.findMany({
      skip,
      take,
      include: {
        _count: {
          select: { favorites: true },
        },
      },
      orderBy: { createdAt: 'desc' },
    });
  }
}
