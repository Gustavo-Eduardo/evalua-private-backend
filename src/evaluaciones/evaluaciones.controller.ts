import {
  Controller,
  Get,
  Post,
  Patch,
  Delete,
  Body,
  Param,
  Query,
  UseGuards,
  Request,
  HttpCode,
  HttpStatus,
} from '@nestjs/common';
import { EvaluacionesService } from './evaluaciones.service';
import { CreateEvaluacionDto } from './dto/create-evaluacion.dto';
import { UpdateEvaluacionDto } from './dto/update-evaluacion.dto';
import {
  EvaluacionResponseDto,
  EvaluacionListItemDto,
  PublicEvaluacionResponseDto,
} from './dto/evaluacion-response.dto';
import { DashboardAuthGuard } from '../auth/guards/dashboard-auth.guard';
import { Public } from '../auth/decorators/public.decorator';

@Controller('evaluaciones')
@UseGuards(DashboardAuthGuard)
export class EvaluacionesController {
  constructor(private readonly evaluacionesService: EvaluacionesService) {}

  /**
   * POST /evaluaciones
   * Create a new evaluacion
   */
  @Post()
  @HttpCode(HttpStatus.CREATED)
  async create(
    @Request() req,
    @Body() createDto: CreateEvaluacionDto,
  ): Promise<EvaluacionResponseDto> {
    const userId = req.user.id;
    return this.evaluacionesService.create(userId, createDto);
  }

  /**
   * GET /evaluaciones
   * Get all evaluaciones for the authenticated user
   * Optional query param: estado (ACTIVO, CERRADO, BORRADOR)
   */
  @Get()
  async findAll(
    @Request() req,
    @Query('estado') estado?: string,
  ): Promise<EvaluacionListItemDto[]> {
    const userId = req.user.id;
    return this.evaluacionesService.findAll(userId, estado);
  }

  /**
   * GET /evaluaciones/:id
   * Get a specific evaluacion by ID
   */
  @Get(':id')
  async findOne(
    @Request() req,
    @Param('id') id: string,
  ): Promise<EvaluacionResponseDto> {
    const userId = req.user.id;
    return this.evaluacionesService.findOne(userId, id);
  }

  /**
   * PATCH /evaluaciones/:id
   * Update an evaluacion
   */
  @Patch(':id')
  async update(
    @Request() req,
    @Param('id') id: string,
    @Body() updateDto: UpdateEvaluacionDto,
  ): Promise<EvaluacionResponseDto> {
    const userId = req.user.id;
    return this.evaluacionesService.update(userId, id, updateDto);
  }

  /**
   * DELETE /evaluaciones/:id
   * Delete an evaluacion
   */
  @Delete(':id')
  @HttpCode(HttpStatus.NO_CONTENT)
  async delete(@Request() req, @Param('id') id: string): Promise<void> {
    const userId = req.user.id;
    return this.evaluacionesService.delete(userId, id);
  }

  @Post(':id/activate')
  async activate(
    @Request() req,
    @Param('id') id: string,
  ): Promise<EvaluacionResponseDto> {
    const userId = req.user.id;
    return this.evaluacionesService.activate(userId, id);
  }

  @Post(':id/close')
  async close(
    @Request() req,
    @Param('id') id: string,
  ): Promise<EvaluacionResponseDto> {
    const userId = req.user.id;
    return this.evaluacionesService.close(userId, id);
  }

  @Get('url/:urlAcceso')
  @Public()
  async findByUrl(
    @Param('urlAcceso') urlAcceso: string,
  ): Promise<PublicEvaluacionResponseDto> {
    return this.evaluacionesService.findByUrl(urlAcceso);
  }
}
