import {
  Injectable,
  NotFoundException,
  ForbiddenException,
  BadRequestException,
} from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';
import { CreateEvaluacionDto } from './dto/create-evaluacion.dto';
import { UpdateEvaluacionDto } from './dto/update-evaluacion.dto';
import {
  EvaluacionResponseDto,
  EvaluacionListItemDto,
  PublicEvaluacionResponseDto,
} from './dto/evaluacion-response.dto';

@Injectable()
export class EvaluacionesService {
  constructor(private prisma: PrismaService) {}

  async create(
    userId: string,
    createDto: CreateEvaluacionDto,
  ): Promise<EvaluacionResponseDto> {
    const tipoAlimento = await this.prisma.tipoAlimento.findUnique({
      where: { id: createDto.tipoAlimentoId },
    });

    if (!tipoAlimento) {
      throw new BadRequestException('Tipo de alimento no encontrado');
    }

    const urlAcceso = await this.generateUniqueUrl(createDto.nombre);

    const evaluacion = await this.prisma.evaluacion.create({
      data: {
        nombre: createDto.nombre,
        descripcion: createDto.descripcion,
        estado: createDto.estado || 'BORRADOR',
        tipoAlimentoId: createDto.tipoAlimentoId,
        tipoEscala: createDto.tipoEscala || 'ESTRELLAS_5',
        urlAcceso: urlAcceso,
        usuarioId: userId,
        categorias: {
          create: createDto.categorias.map((cat, index) => ({
            categoriaId: cat.categoriaId,
            orden: index,
            cualidades: {
              create: cat.cualidadIds.map((cualidadId, idx) => {
                const config = cat.cualidadesConfig?.find(c => c.cualidadId === cualidadId);
                return {
                  cualidadId: cualidadId,
                  orden: idx,
                  tipoEscala: config?.tipoEscala || 'Estrellas',
                  numeroEstrellas: config?.numeroEstrellas || 5,
                  rangoNumerico: config?.rangoNumerico || 10,
                };
              }),
            },
          })),
        },
      },
      include: {
        tipoAlimento: {
          select: {
            id: true,
            nombre: true,
            icono: true,
          },
        },
        categorias: {
          include: {
            categoria: true,
            cualidades: {
              include: {
                cualidad: true,
              },
              orderBy: {
                orden: 'asc',
              },
            },
          },
          orderBy: {
            orden: 'asc',
          },
        },
      },
    });

    return this.mapToResponseDto(evaluacion);
  }

  async findAll(
    userId: string,
    estado?: string,
  ): Promise<EvaluacionListItemDto[]> {
    const evaluaciones = await this.prisma.evaluacion.findMany({
      where: {
        usuarioId: userId,
        ...(estado && { estado: estado as any }),
      },
      include: {
        tipoAlimento: {
          select: {
            id: true,
            nombre: true,
            icono: true,
          },
        },
        _count: {
          select: {
            respuestas: true,
          },
        },
      },
      orderBy: {
        updatedAt: 'desc',
      },
    });

    return evaluaciones.map((ev) => ({
      id: ev.id,
      nombre: ev.nombre,
      descripcion: ev.descripcion,
      estado: ev.estado as any,
      tipoEscala: ev.tipoEscala as any,
      urlAcceso: ev.urlAcceso,
      tipoAlimento: ev.tipoAlimento,
      respuestas: ev._count.respuestas,
      createdAt: ev.createdAt,
      updatedAt: ev.updatedAt,
    }));
  }

  async findOne(userId: string, id: string): Promise<EvaluacionResponseDto> {
    const evaluacion = await this.prisma.evaluacion.findUnique({
      where: { id },
      include: {
        tipoAlimento: {
          select: {
            id: true,
            nombre: true,
            icono: true,
          },
        },
        categorias: {
          include: {
            categoria: true,
            cualidades: {
              include: {
                cualidad: true,
              },
              orderBy: {
                orden: 'asc',
              },
            },
          },
          orderBy: {
            orden: 'asc',
          },
        },
        _count: {
          select: {
            respuestas: true,
          },
        },
      },
    });

    if (!evaluacion) {
      throw new NotFoundException('Evaluación no encontrada');
    }

    if (evaluacion.usuarioId !== userId) {
      throw new ForbiddenException(
        'No tienes permiso para acceder a esta evaluación',
      );
    }

    return this.mapToResponseDto(evaluacion);
  }

  async update(
    userId: string,
    id: string,
    updateDto: UpdateEvaluacionDto,
  ): Promise<EvaluacionResponseDto> {
    const existing = await this.prisma.evaluacion.findUnique({
      where: { id },
    });

    if (!existing) {
      throw new NotFoundException('Evaluación no encontrada');
    }

    if (existing.usuarioId !== userId) {
      throw new ForbiddenException(
        'No tienes permiso para modificar esta evaluación',
      );
    }

    if (updateDto.tipoAlimentoId) {
      const tipoAlimento = await this.prisma.tipoAlimento.findUnique({
        where: { id: updateDto.tipoAlimentoId },
      });

      if (!tipoAlimento) {
        throw new BadRequestException('Tipo de alimento no encontrado');
      }
    }

    if (updateDto.cualidadesConfig && updateDto.cualidadesConfig.length > 0) {
      for (const config of updateDto.cualidadesConfig) {
        const updateData: any = {};
        
        if (config.tipoEscala !== undefined) {
          updateData.tipoEscala = config.tipoEscala;
        }
        if (config.numeroEstrellas !== undefined) {
          updateData.numeroEstrellas = config.numeroEstrellas;
        }
        if (config.rangoNumerico !== undefined) {
          updateData.rangoNumerico = config.rangoNumerico;
        }
        
        if (Object.keys(updateData).length > 0) {
          await this.prisma.evaluacionCualidad.update({
            where: { id: config.evaluacionCualidadId },
            data: updateData,
          });
        }
      }
    }

    if (updateDto.categorias) {
      await this.prisma.evaluacionCategoria.deleteMany({
        where: { evaluacionId: id },
      });
    }

    const evaluacion = await this.prisma.evaluacion.update({
      where: { id },
      data: {
        ...(updateDto.nombre && { nombre: updateDto.nombre }),
        ...(updateDto.descripcion !== undefined && {
          descripcion: updateDto.descripcion,
        }),
        ...(updateDto.estado && { estado: updateDto.estado }),
        ...(updateDto.tipoEscala && { tipoEscala: updateDto.tipoEscala }),
        ...(updateDto.tipoAlimentoId && {
          tipoAlimentoId: updateDto.tipoAlimentoId,
        }),
        ...(updateDto.categorias && {
          categorias: {
            create: updateDto.categorias.map((cat, index) => ({
              categoriaId: cat.categoriaId,
              orden: index,
              cualidades: {
                create: cat.cualidadIds.map((cualidadId, idx) => {
                  const config = cat.cualidadesConfig?.find(c => c.cualidadId === cualidadId);
                  return {
                    cualidadId: cualidadId,
                    orden: idx,
                    ...(config && {
                      tipoEscala: config.tipoEscala || 'Estrellas',
                      numeroEstrellas: config.numeroEstrellas || 5,
                      rangoNumerico: config.rangoNumerico || 10,
                    }),
                  };
                }),
              },
            })),
          },
        }),
      },
      include: {
        tipoAlimento: {
          select: {
            id: true,
            nombre: true,
            icono: true,
          },
        },
        categorias: {
          include: {
            categoria: true,
            cualidades: {
              include: {
                cualidad: true,
              },
              orderBy: {
                orden: 'asc',
              },
            },
          },
          orderBy: {
            orden: 'asc',
          },
        },
      },
    });

    return this.mapToResponseDto(evaluacion);
  }

  async delete(userId: string, id: string): Promise<void> {
    const existing = await this.prisma.evaluacion.findUnique({
      where: { id },
    });

    if (!existing) {
      throw new NotFoundException('Evaluación no encontrada');
    }

    if (existing.usuarioId !== userId) {
      throw new ForbiddenException(
        'No tienes permiso para eliminar esta evaluación',
      );
    }

    await this.prisma.evaluacion.delete({
      where: { id },
    });
  }

  async activate(userId: string, id: string): Promise<EvaluacionResponseDto> {
    const evaluacion = await this.findOne(userId, id);

    if (evaluacion.estado !== 'BORRADOR') {
      throw new BadRequestException(
        'Solo se pueden activar evaluaciones en borrador',
      );
    }

    const updated = await this.prisma.evaluacion.update({
      where: { id },
      data: {
        estado: 'ACTIVA',
        fechaInicio: new Date(),
      },
      include: {
        tipoAlimento: {
          select: {
            id: true,
            nombre: true,
            icono: true,
          },
        },
        categorias: {
          include: {
            categoria: true,
            cualidades: {
              include: {
                cualidad: true,
              },
              orderBy: {
                orden: 'asc',
              },
            },
          },
          orderBy: {
            orden: 'asc',
          },
        },
      },
    });

    return this.mapToResponseDto(updated);
  }

  async close(userId: string, id: string): Promise<EvaluacionResponseDto> {
    const evaluacion = await this.findOne(userId, id);

    if (!['ACTIVA', 'EN_PROGRESO'].includes(evaluacion.estado)) {
      throw new BadRequestException(
        'Solo se pueden cerrar evaluaciones activas o en progreso',
      );
    }

    const updated = await this.prisma.evaluacion.update({
      where: { id },
      data: {
        estado: 'CERRADA',
        fechaCierre: new Date(),
      },
      include: {
        tipoAlimento: {
          select: {
            id: true,
            nombre: true,
            icono: true,
          },
        },
        categorias: {
          include: {
            categoria: true,
            cualidades: {
              include: {
                cualidad: true,
              },
              orderBy: {
                orden: 'asc',
              },
            },
          },
          orderBy: {
            orden: 'asc',
          },
        },
      },
    });

    return this.mapToResponseDto(updated);
  }

  async findByUrl(urlAcceso: string): Promise<PublicEvaluacionResponseDto> {
    const evaluacion = await this.prisma.evaluacion.findUnique({
      where: { urlAcceso },
      include: {
        tipoAlimento: {
          select: {
            nombre: true,
          },
        },
        categorias: {
          include: {
            categoria: {
              select: {
                id: true,
                nombre: true,
              },
            },
            cualidades: {
              include: {
                cualidad: {
                  select: {
                    id: true,
                    nombre: true,
                  },
                },
              },
              orderBy: {
                orden: 'asc',
              },
            },
          },
          orderBy: {
            orden: 'asc',
          },
        },
      },
    });

    if (!evaluacion) {
      throw new NotFoundException('Evaluación no encontrada');
    }

    if (evaluacion.estado === 'BORRADOR') {
      throw new ForbiddenException('Esta evaluación no está disponible');
    }

    if (evaluacion.estado === 'CERRADA') {
      throw new ForbiddenException('Esta evaluación ya no está aceptando respuestas');
    }

    return {
      id: evaluacion.id,
      nombre: evaluacion.nombre,
      descripcion: evaluacion.descripcion,
      tipoEscala: evaluacion.tipoEscala as any,
      tipoAlimento: evaluacion.tipoAlimento,
      categorias: evaluacion.categorias.map((ec: any) => ({
        id: ec.categoria.id,
        nombre: ec.categoria.nombre,
        orden: ec.orden,
        evaluacionCategoriaId: ec.id,
        cualidades: ec.cualidades.map((eq: any) => ({
          id: eq.cualidad.id,
          nombre: eq.cualidad.nombre,
          orden: eq.orden,
          evaluacionCualidadId: eq.id,
          tipoEscala: eq.tipoEscala || 'Estrellas',
          numeroEstrellas: eq.numeroEstrellas || 5,
          rangoNumerico: eq.rangoNumerico || 10,
        })),
      })),
    };
  }

  private async generateUniqueUrl(nombre: string): Promise<string> {
    const baseSlug = nombre
      .toLowerCase()
      .normalize('NFD')
      .replace(/[\u0300-\u036f]/g, '')
      .replace(/[^a-z0-9]+/g, '-')
      .replace(/^-+|-+$/g, '');

    let slug = baseSlug;
    let counter = 1;

    while (
      await this.prisma.evaluacion.findUnique({ where: { urlAcceso: slug } })
    ) {
      slug = `${baseSlug}-${counter}`;
      counter++;
    }

    return slug;
  }

  private mapToResponseDto(evaluacion: any): EvaluacionResponseDto {
    return {
      id: evaluacion.id,
      nombre: evaluacion.nombre,
      descripcion: evaluacion.descripcion,
      estado: evaluacion.estado,
      tipoEscala: evaluacion.tipoEscala,
      urlAcceso: evaluacion.urlAcceso,
      codigoQr: evaluacion.codigoQr,
      tipoAlimentoId: evaluacion.tipoAlimentoId,
      tipoAlimento: evaluacion.tipoAlimento,
      categorias: evaluacion.categorias.map((ec: any) => ({
        id: ec.categoria.id,
        nombre: ec.categoria.nombre,
        orden: ec.orden,
        evaluacionCategoriaId: ec.id,
        cualidades: ec.cualidades.map((eq: any) => ({
          id: eq.cualidad.id,
          nombre: eq.cualidad.nombre,
          orden: eq.orden,
          evaluacionCualidadId: eq.id,
          tipoEscala: eq.tipoEscala,
          numeroEstrellas: eq.numeroEstrellas,
          rangoNumerico: eq.rangoNumerico,
        })),
      })),
      usuarioId: evaluacion.usuarioId,
      createdAt: evaluacion.createdAt,
      updatedAt: evaluacion.updatedAt,
      fechaInicio: evaluacion.fechaInicio,
      fechaCierre: evaluacion.fechaCierre,
      _count: evaluacion._count,
    };
  }
}
