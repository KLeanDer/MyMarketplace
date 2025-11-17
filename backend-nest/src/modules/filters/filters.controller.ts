import { Controller, Get, Param } from '@nestjs/common';
import { FiltersService } from './filters.service';

@Controller('api/filters')
export class FiltersController {
  constructor(private readonly filtersService: FiltersService) {}

  @Get()
  getAllFilters() {
    return this.filtersService.getAll();
  }

  @Get(':slug')
  getFilter(@Param('slug') slug: string) {
    return this.filtersService.getBySlug(slug);
  }
}
