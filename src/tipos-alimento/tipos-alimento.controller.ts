import { Controller, Get, Param, UseGuards } from '@nestjs/common';
import { TiposAlimentoService } from './tipos-alimento.service';
import {
  TipoAlimentoResponseDto,
  CategoriaAlimentoResponseDto,
} from './dto/tipo-alimento-response.dto';
import { DashboardAuthGuard } from '../auth/guards/dashboard-auth.guard';

@UseGuards(DashboardAuthGuard)
@Controller('tipos-alimento')
export class TiposAlimentoController {
  constructor(private readonly tiposAlimentoService: TiposAlimentoService) {}

  /**
   * GET /tipos-alimento/categorias
   * Get all food categories with their food types grouped
   */
  @Get('categorias')
  async getCategoriesWithTypes(): Promise<CategoriaAlimentoResponseDto[]> {
    return this.tiposAlimentoService.getCategoriesWithTypes();
  }

  /**
   * GET /tipos-alimento
   * Get all food types
   */
  @Get()
  async findAll(): Promise<TipoAlimentoResponseDto[]> {
    return this.tiposAlimentoService.findAll();
  }

  /**
   * GET /tipos-alimento/:id
   * Get a specific food type by ID
   */
  @Get(':id')
  async findOne(@Param('id') id: string): Promise<TipoAlimentoResponseDto> {
    return this.tiposAlimentoService.findOne(id);
  }

  /**
   * GET /tipos-alimento/categoria/:categoriaId
   * Get all food types for a specific category
   */
  @Get('categoria/:categoriaId')
  async findByCategory(
    @Param('categoriaId') categoriaId: string,
  ): Promise<TipoAlimentoResponseDto[]> {
    return this.tiposAlimentoService.findByCategory(categoriaId);
  }
}
