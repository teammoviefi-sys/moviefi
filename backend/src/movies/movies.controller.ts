import { Controller, Get, Param, Query } from '@nestjs/common';
import { ApiTags, ApiOkResponse } from '@nestjs/swagger';
import { MoviesService } from './movies.service';

@ApiTags('Movies')
@Controller('movies')
export class MoviesController {
  constructor(private moviesService: MoviesService) {}

  @Get()
  @ApiOkResponse()
  async getAllMovies(
    @Query('skip') skip: string = '0',
    @Query('take') take: string = '20',
  ) {
    return this.moviesService.getAllMovies(
      parseInt(skip),
      parseInt(take),
    );
  }

  @Get(':id')
  @ApiOkResponse()
  async getMovie(@Param('id') id: string) {
    return this.moviesService.getMovieById(id);
  }
}
