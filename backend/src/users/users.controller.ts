import {
  Controller,
  Get,
  Post,
  Delete,
  Param,
  Body,
  UseGuards,
  Req,
  Query,
  HttpCode,
} from '@nestjs/common';
import { ApiTags, ApiBearerAuth, ApiOkResponse, ApiCreatedResponse } from '@nestjs/swagger';
import { UsersService } from './users.service';
import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard';

@ApiTags('Users')
@ApiBearerAuth('JWT')
@Controller('users')
@UseGuards(JwtAuthGuard)
export class UsersController {
  constructor(private usersService: UsersService) {}

  @Get('favorites')
  @ApiOkResponse()
  async getFavorites(
    @Req() req: any,
    @Query('skip') skip: string = '0',
    @Query('take') take: string = '20',
  ) {
    return this.usersService.getUserFavorites(
      req.user.userId,
      parseInt(skip),
      parseInt(take),
    );
  }

  @Post('favorites')
  @HttpCode(201)
  @ApiCreatedResponse()
  async addFavorite(
    @Req() req: any,
    @Body() body: { movieId: string },
  ) {
    return this.usersService.addFavorite(req.user.userId, body.movieId);
  }

  @Delete('favorites/:movieId')
  @HttpCode(200)
  @ApiOkResponse()
  async removeFavorite(
    @Req() req: any,
    @Param('movieId') movieId: string,
  ) {
    return this.usersService.removeFavorite(req.user.userId, movieId);
  }

  @Get('favorites/:movieId')
  @ApiOkResponse()
  async isFavorited(
    @Req() req: any,
    @Param('movieId') movieId: string,
  ) {
    const isFavorited = await this.usersService.isFavorited(
      req.user.userId,
      movieId,
    );
    return { isFavorited };
  }
}
