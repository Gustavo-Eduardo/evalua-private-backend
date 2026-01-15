import {
  Controller,
  Get,
  Param,
  Post,
  Body,
  Delete,
  UseGuards,
  Request,
} from '@nestjs/common'
import { CategoriasEvaluacionService } from './categorias-evaluacion.service'
import {
  CategoriaEvaluacionResponseDto,
  CategoriaWithItemsDto,
} from './dto/categoria-evaluacion-response.dto'
import { CreateCategoriaEvaluacionDto } from './dto/create-categoria-evaluacion.dto'
import { DashboardAuthGuard } from '../auth/guards/dashboard-auth.guard'

@UseGuards(DashboardAuthGuard)
@Controller('categorias-evaluacion')
export class CategoriasEvaluacionController {
  constructor(
    private readonly categoriasEvaluacionService: CategoriasEvaluacionService,
  ) {}

  /**
   * GET /categorias-evaluacion/tipo-alimento/:tipoAlimentoId
   * Get evaluation categories for a specific food type
   * Returns recommended categories and other available categories
   */
  @Get('tipo-alimento/:tipoAlimentoId')
  async findByTipoAlimento(
    @Param('tipoAlimentoId') tipoAlimentoId: string,
  ): Promise<{
    recomendadas: CategoriaWithItemsDto[]
    otras: CategoriaWithItemsDto[]
  }> {
    return this.categoriasEvaluacionService.findByTipoAlimento(tipoAlimentoId)
  }

  /**
   * GET /categorias-evaluacion/tipo/:tipoNombre
   * Get evaluation categories by food type name (e.g., 'cerveza', 'vino')
   */
  @Get('tipo/:tipoNombre')
  async findByTipoAlimentoNombre(
    @Request() req,
    @Param('tipoNombre') tipoNombre: string,
  ): Promise<{
    recomendadas: CategoriaWithItemsDto[]
    otras: CategoriaWithItemsDto[]
    personalizadas?: CategoriaWithItemsDto[]
  }> {
    return this.categoriasEvaluacionService.findByTipoAlimentoNombre(
      tipoNombre,
      req.user?.id,
    )
  }

  /**
   * GET /categorias-evaluacion
   * Get all evaluation categories with their criteria
   */
  @Get()
  async findAll(): Promise<CategoriaEvaluacionResponseDto[]> {
    return this.categoriasEvaluacionService.findAll()
  }

  /**
   * POST /categorias-evaluacion
   * Create a custom evaluation category with qualities
   */
  @Post()
  async create(
    @Request() req,
    @Body() createDto: CreateCategoriaEvaluacionDto,
  ): Promise<CategoriaWithItemsDto> {
    return this.categoriasEvaluacionService.create(req.user.id, createDto)
  }

  /**
   * DELETE /categorias-evaluacion/:id
   * Delete a custom evaluation category (only user's own categories)
   */
  @Delete(':id')
  async delete(
    @Request() req,
    @Param('id') id: string,
  ): Promise<{ message: string }> {
    return this.categoriasEvaluacionService.delete(req.user.id, id);
  }

  /**
   * GET /categorias-evaluacion/:id
   * Get a specific evaluation category by ID
   */
  @Get(':id')
  async findOne(
    @Param('id') id: string,
  ): Promise<CategoriaEvaluacionResponseDto> {
    return this.categoriasEvaluacionService.findOne(id)
  }
}
