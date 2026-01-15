import { Controller, Get, Param, UseGuards, Request } from '@nestjs/common'
import { EstadisticasService } from './estadisticas.service'
import {
  EstadisticasResponseDto,
  ResumenEstadisticasDto,
} from './dto/estadisticas-response.dto'
import { DashboardAuthGuard } from '../auth/guards/dashboard-auth.guard'

@Controller('estadisticas')
@UseGuards(DashboardAuthGuard)
export class EstadisticasController {
  constructor(private readonly estadisticasService: EstadisticasService) {}

  /**
   * GET /estadisticas/evaluacion/:evaluacionId
   * Get detailed statistics for a specific evaluation
   * Includes ratings distribution, averages, and per-quality metrics
   */
  @Get('evaluacion/:evaluacionId')
  async getEstadisticas(
    @Request() req,
    @Param('evaluacionId') evaluacionId: string,
  ): Promise<EstadisticasResponseDto> {
    return this.estadisticasService.getEstadisticas(req.user.id, evaluacionId)
  }

  /**
   * GET /estadisticas/evaluacion/:evaluacionId/resumen
   * Get summary statistics for a specific evaluation
   * Returns aggregated metrics by category
   */
  @Get('evaluacion/:evaluacionId/resumen')
  async getResumen(
    @Request() req,
    @Param('evaluacionId') evaluacionId: string,
  ): Promise<ResumenEstadisticasDto> {
    return this.estadisticasService.getResumen(req.user.id, evaluacionId)
  }
}
