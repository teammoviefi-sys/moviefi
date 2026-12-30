import { Injectable, NotFoundException, BadRequestException } from '@nestjs/common';
import { PrismaService } from '../database/prisma.service';

@Injectable()
export class UsersService {
  constructor(private prisma: PrismaService) {}

  async getUserFavorites(userId: string, skip = 0, take = 20) {
    const favorites = await this.prisma.favorite.findMany({
      where: { userId },
      include: { movie: true },
      skip,
      take,
      orderBy: { createdAt: 'desc' },
    });

    return favorites.map((fav) => fav.movie);
  }

  async addFavorite(userId: string, movieId: string) {
    // Check if movie exists
    const movie = await this.prisma.movie.findUnique({
      where: { id: movieId },
    });

    if (!movie) {
      throw new NotFoundException('Movie not found');
    }

    // Check if already favorited
    const existing = await this.prisma.favorite.findUnique({
      where: {
        userId_movieId: { userId, movieId },
      },
    });

    if (existing) {
      throw new BadRequestException('Movie already in favorites');
    }

    return this.prisma.favorite.create({
      data: {
        userId,
        movieId,
      },
      include: { movie: true },
    });
  }

  async removeFavorite(userId: string, movieId: string) {
    const favorite = await this.prisma.favorite.findUnique({
      where: {
        userId_movieId: { userId, movieId },
      },
    });

    if (!favorite) {
      throw new NotFoundException('Favorite not found');
    }

    await this.prisma.favorite.delete({
      where: {
        userId_movieId: { userId, movieId },
      },
    });

    return { message: 'Removed from favorites' };
  }

  async isFavorited(userId: string, movieId: string) {
    const favorite = await this.prisma.favorite.findUnique({
      where: {
        userId_movieId: { userId, movieId },
      },
    });

    return !!favorite;
  }
}
