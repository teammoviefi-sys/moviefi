import { Injectable } from '@nestjs/common';
import { PrismaService } from '../database/prisma.service';

@Injectable()
export class SearchService {
  constructor(private prisma: PrismaService) {}

  async searchMovies(query: string, limit = 20) {
    if (!query || query.trim().length === 0) {
      return [];
    }

    return this.prisma.movie.findMany({
      where: {
        OR: [
          {
            title: {
              contains: query,
              mode: 'insensitive',
            },
          },
          {
            cast: {
              contains: query,
              mode: 'insensitive',
            },
          },
        ],
      },
      take: limit,
    });
  }

  async getSuggestions(query: string, limit = 10) {
    if (!query || query.trim().length === 0) {
      return [];
    }

    const movies = await this.prisma.movie.findMany({
      where: {
        title: {
          contains: query,
          mode: 'insensitive',
        },
      },
      take: limit,
      select: { id: true, title: true },
    });

    return movies.map((m) => m.title);
  }
}
