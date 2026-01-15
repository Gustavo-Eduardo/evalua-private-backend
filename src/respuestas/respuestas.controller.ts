import {
  Controller,
  Get,
  Post,
  Body,
  Param,
  UseGuards,
  Request,
  Req,
} from '@nestjs/common';
import { RespuestasService } from './respuestas.service';
import { CreateRespuestaDto } from './dto/create-respuesta.dto';
import {
  RespuestaResponseDto,
  RespuestaListItemDto,
} from './dto/respuesta-response.dto';
import { DashboardAuthGuard } from '../auth/guards/dashboard-auth.guard';
import { Public } from '../auth/decorators/public.decorator';

@Controller('respuestas')
export class RespuestasController {
  constructor(private readonly respuestasService: RespuestasService) {}

  @Post()
  @Public()
  async create(
    @Body() createDto: CreateRespuestaDto,
    @Req() req: any,
  ): Promise<RespuestaResponseDto> {
    return this.respuestasService.create(
      createDto,
      req.ip,
      req.headers['user-agent'],
    );
  }

  @Get('evaluacion/:evaluacionId')
  @UseGuards(DashboardAuthGuard)
  async findByEvaluacion(
    @Request() req,
    @Param('evaluacionId') evaluacionId: string,
  ): Promise<RespuestaListItemDto[]> {
    return this.respuestasService.findByEvaluacion(req.user.id, evaluacionId);
  }

  @Get(':id')
  @UseGuards(DashboardAuthGuard)
  async findOne(
    @Request() req,
    @Param('id') id: string,
  ): Promise<RespuestaResponseDto> {
    return this.respuestasService.findOne(req.user.id, id);
  }
}
