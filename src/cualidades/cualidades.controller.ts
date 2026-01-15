import {
  Controller,
  Get,
  Post,
  Delete,
  Body,
  Param,
  UseGuards,
  Request,
  HttpCode,
  HttpStatus,
} from '@nestjs/common'
import { CualidadesService } from './cualidades.service'
import { CreateCualidadDto } from './dto/create-cualidad.dto'
import { CualidadResponseDto } from './dto/cualidad-response.dto'
import { DashboardAuthGuard } from '../auth/guards/dashboard-auth.guard'

@Controller('cualidades')
@UseGuards(DashboardAuthGuard)
export class CualidadesController {
  constructor(private readonly cualidadesService: CualidadesService) {}

  /**
   * GET /cualidades
   * Get all predefined and system qualities
   */
  @Get()
  async findAll(): Promise<CualidadResponseDto[]> {
    return this.cualidadesService.findAll()
  }

  /**
   * GET /cualidades/categoria/:categoriaId
   * Get all qualities for a specific evaluation category
   */
  @Get('categoria/:categoriaId')
  async findByCategoria(
    @Param('categoriaId') categoriaId: string,
  ): Promise<CualidadResponseDto[]> {
    return this.cualidadesService.findByCategoria(categoriaId)
  }

  /**
   * GET /cualidades/custom
   * Get user-created custom qualities
   */
  @Get('custom')
  async findCustom(@Request() req): Promise<CualidadResponseDto[]> {
    return this.cualidadesService.findCustom(req.user.id)
  }

  /**
   * POST /cualidades
   * Create a new custom quality
   */
  @Post()
  async create(
    @Request() req,
    @Body() createDto: CreateCualidadDto,
  ): Promise<CualidadResponseDto> {
    return this.cualidadesService.create(req.user.id, createDto)
  }

  @Delete(':id')
  @HttpCode(HttpStatus.NO_CONTENT)
  async delete(@Request() req, @Param('id') id: string): Promise<void> {
    return this.cualidadesService.delete(req.user.id, id)
  }
}
