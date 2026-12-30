import { Controller, Get, Query } from '@nestjs/common';
import { ApiTags, ApiOkResponse } from '@nestjs/swagger';
import { SearchService } from './search.service';

@ApiTags('Search')
@Controller('search')
export class SearchController {
  constructor(private searchService: SearchService) {}

  @Get()
  @ApiOkResponse()
  async search(
    @Query('q') query: string,
    @Query('limit') limit: string = '20',
  ) {
    return this.searchService.searchMovies(query, parseInt(limit));
  }

  @Get('suggestions')
  @ApiOkResponse()
  async suggestions(
    @Query('q') query: string,
    @Query('limit') limit: string = '10',
  ) {
    return this.searchService.getSuggestions(query, parseInt(limit));
  }
}
