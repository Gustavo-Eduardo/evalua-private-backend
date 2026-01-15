import {
  Injectable,
  NotFoundException,
  ForbiddenException,
  BadRequestException,
} from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';
import { CreateCualidadDto } from './dto/create-cualidad.dto';
import { CualidadResponseDto } from './dto/cualidad-response.dto';

@Injectable()
export class CualidadesService {
  constructor(private prisma: PrismaService) {}

  async findAll(): Promise<CualidadResponseDto[]> {
    const cualidades = await this.prisma.cualidad.findMany({
      where: {
        esPredefinida: true,
      },
      include: {
        categoria: {
          select: {
            id: true,
            nombre: true,
          },
        },
      },
      orderBy: {
        nombre: 'asc',
      },
    });

    return cualidades;
  }

  async findByCategoria(categoriaId: string): Promise<CualidadResponseDto[]> {
    const categoria = await this.prisma.categoriaEvaluacion.findUnique({
      where: { id: categoriaId },
    });

    if (!categoria) {
      throw new NotFoundException(
        `Categoría con ID ${categoriaId} no encontrada`,
      );
    }

    const cualidades = await this.prisma.cualidad.findMany({
      where: {
        categoriaId,
        esPredefinida: true,
      },
      include: {
        categoria: {
          select: {
            id: true,
            nombre: true,
          },
        },
      },
      orderBy: {
        nombre: 'asc',
      },
    });

    return cualidades;
  }

  async findCustom(userId: string): Promise<CualidadResponseDto[]> {
    const cualidades = await this.prisma.cualidad.findMany({
      where: {
        usuarioId: userId,
        esPredefinida: false,
      },
      include: {
        categoria: {
          select: {
            id: true,
            nombre: true,
          },
        },
      },
      orderBy: {
        createdAt: 'desc',
      },
    });

    return cualidades;
  }

  async create(
    userId: string,
    createDto: CreateCualidadDto,
  ): Promise<CualidadResponseDto> {
    const categoria = await this.prisma.categoriaEvaluacion.findUnique({
      where: { id: createDto.categoriaId },
    });

    if (!categoria) {
      throw new BadRequestException('Categoría no encontrada');
    }

    const cualidad = await this.prisma.cualidad.create({
      data: {
        nombre: createDto.nombre,
        categoriaId: createDto.categoriaId,
        esPredefinida: false,
        usuarioId: userId,
      },
      include: {
        categoria: {
          select: {
            id: true,
            nombre: true,
          },
        },
      },
    });

    return cualidad;
  }

  async delete(userId: string, id: string): Promise<void> {
    const cualidad = await this.prisma.cualidad.findUnique({
      where: { id },
    });

    if (!cualidad) {
      throw new NotFoundException('Cualidad no encontrada');
    }

    if (cualidad.esPredefinida) {
      throw new ForbiddenException(
        'No se pueden eliminar cualidades predefinidas',
      );
    }

    if (cualidad.usuarioId !== userId) {
      throw new ForbiddenException(
        'No tienes permiso para eliminar esta cualidad',
      );
    }

    await this.prisma.cualidad.delete({
      where: { id },
    });
  }
}
