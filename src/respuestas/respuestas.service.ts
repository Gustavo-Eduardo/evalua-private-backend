import {
  Injectable,
  NotFoundException,
  ForbiddenException,
  BadRequestException,
} from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';
import { CreateRespuestaDto } from './dto/create-respuesta.dto';
import {
  RespuestaResponseDto,
  RespuestaListItemDto,
} from './dto/respuesta-response.dto';

@Injectable()
export class RespuestasService {
  constructor(private prisma: PrismaService) {}

  async create(
    createDto: CreateRespuestaDto,
    ipAddress?: string,
    userAgent?: string,
  ): Promise<RespuestaResponseDto> {
    const evaluacion = await this.prisma.evaluacion.findUnique({
      where: { id: createDto.evaluacionId },
      include: {
        tipoAlimento: true,
      },
    });

    if (!evaluacion) {
      throw new NotFoundException('Evaluación no encontrada');
    }

    if (evaluacion.estado === 'BORRADOR') {
      throw new ForbiddenException('Esta evaluación no está disponible');
    }

    if (evaluacion.estado === 'CERRADA') {
      throw new ForbiddenException(
        'Esta evaluación ya no está aceptando respuestas',
      );
    }

    const tipoEscala = evaluacion.tipoEscala;

    for (const cualidad of createDto.cualidades) {
      if (!cualidad.noApropiado && cualidad.valoracion !== undefined) {
        if (!this.validateValoracion(tipoEscala, cualidad.valoracion)) {
          throw new BadRequestException(
            `Valoración inválida para el tipo de escala ${tipoEscala}`,
          );
        }
      }
    }

    const respuesta = await this.prisma.respuesta.create({
      data: {
        evaluacionId: createDto.evaluacionId,
        identificadorEvaluado: createDto.identificadorEvaluado,
        comentario: createDto.comentario,
        ipAddress: ipAddress,
        userAgent: userAgent,
        respuestasCualidades: {
          create: createDto.cualidades.map((c) => ({
            evaluacionCualidadId: c.evaluacionCualidadId,
            valoracion: c.noApropiado ? null : c.valoracion,
            noApropiado: c.noApropiado || false,
          })),
        },
      },
      include: {
        respuestasCualidades: {
          include: {
            evaluacionCualidad: {
              include: {
                cualidad: {
                  select: {
                    nombre: true,
                  },
                },
              },
            },
          },
        },
      },
    });

    if (evaluacion.estado === 'ACTIVA') {
      await this.prisma.evaluacion.update({
        where: { id: createDto.evaluacionId },
        data: { estado: 'EN_PROGRESO' },
      });
    }

    return {
      id: respuesta.id,
      evaluacionId: respuesta.evaluacionId,
      identificadorEvaluado: respuesta.identificadorEvaluado,
      comentario: respuesta.comentario,
      respuestasCualidades: respuesta.respuestasCualidades.map((rc) => ({
        id: rc.id,
        evaluacionCualidadId: rc.evaluacionCualidadId,
        valoracion: rc.valoracion,
        noApropiado: rc.noApropiado,
        cualidad: {
          nombre: rc.evaluacionCualidad.cualidad.nombre,
        },
      })),
      createdAt: respuesta.createdAt,
    };
  }

  async findByEvaluacion(
    userId: string,
    evaluacionId: string,
  ): Promise<RespuestaListItemDto[]> {
    const evaluacion = await this.prisma.evaluacion.findUnique({
      where: { id: evaluacionId },
    });

    if (!evaluacion) {
      throw new NotFoundException('Evaluación no encontrada');
    }

    if (evaluacion.usuarioId !== userId) {
      throw new ForbiddenException(
        'No tienes permiso para ver estas respuestas',
      );
    }

    const respuestas = await this.prisma.respuesta.findMany({
      where: { evaluacionId },
      select: {
        id: true,
        identificadorEvaluado: true,
        comentario: true,
        createdAt: true,
      },
      orderBy: {
        createdAt: 'desc',
      },
    });

    return respuestas;
  }

  async findOne(userId: string, id: string): Promise<RespuestaResponseDto> {
    const respuesta = await this.prisma.respuesta.findUnique({
      where: { id },
      include: {
        evaluacion: {
          select: {
            usuarioId: true,
          },
        },
        respuestasCualidades: {
          include: {
            evaluacionCualidad: {
              include: {
                cualidad: {
                  select: {
                    nombre: true,
                  },
                },
              },
            },
          },
        },
      },
    });

    if (!respuesta) {
      throw new NotFoundException('Respuesta no encontrada');
    }

    if (respuesta.evaluacion.usuarioId !== userId) {
      throw new ForbiddenException(
        'No tienes permiso para ver esta respuesta',
      );
    }

    return {
      id: respuesta.id,
      evaluacionId: respuesta.evaluacionId,
      identificadorEvaluado: respuesta.identificadorEvaluado,
      comentario: respuesta.comentario,
      respuestasCualidades: respuesta.respuestasCualidades.map((rc) => ({
        id: rc.id,
        evaluacionCualidadId: rc.evaluacionCualidadId,
        valoracion: rc.valoracion,
        noApropiado: rc.noApropiado,
        cualidad: {
          nombre: rc.evaluacionCualidad.cualidad.nombre,
        },
      })),
      createdAt: respuesta.createdAt,
    };
  }

  private validateValoracion(tipoEscala: string, valoracion: number): boolean {
    switch (tipoEscala) {
      case 'ESTRELLAS_3':
        return valoracion >= 1 && valoracion <= 3;
      case 'ESTRELLAS_5':
        return valoracion >= 1 && valoracion <= 5;
      case 'ESTRELLAS_7':
        return valoracion >= 1 && valoracion <= 7;
      case 'DESLIZADOR':
        return valoracion >= 0 && valoracion <= 100;
      default:
        return false;
    }
  }
}
