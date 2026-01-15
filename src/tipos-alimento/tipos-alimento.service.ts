import { Injectable, NotFoundException } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';
import {
  TipoAlimentoResponseDto,
  CategoriaAlimentoResponseDto,
} from './dto/tipo-alimento-response.dto';

@Injectable()
export class TiposAlimentoService {
  constructor(private prisma: PrismaService) {}

  /**
   * Get all food categories with their food types grouped
   * Returns structure similar to: { 'Bebidas': [...tipos], 'Lácteos': [...tipos] }
   */
  async getCategoriesWithTypes(): Promise<CategoriaAlimentoResponseDto[]> {
    const categorias = await this.prisma.categoriaAlimento.findMany({
      where: {
        activo: true,
      },
      include: {
        tiposAlimento: {
          where: {
            activo: true,
          },
          select: {
            id: true,
            nombre: true,
            icono: true,
          },
          orderBy: {
            nombre: 'asc',
          },
        },
      },
      orderBy: {
        nombre: 'asc',
      },
    });

    return categorias;
  }

  /**
   * Get all food types with their categories
   */
  async findAll(): Promise<TipoAlimentoResponseDto[]> {
    const tipos = await this.prisma.tipoAlimento.findMany({
      where: {
        activo: true,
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

    return tipos;
  }

  /**
   * Get a single food type by ID
   */
  async findOne(id: string): Promise<TipoAlimentoResponseDto> {
    const tipo = await this.prisma.tipoAlimento.findUnique({
      where: { id },
      include: {
        categoria: {
          select: {
            id: true,
            nombre: true,
          },
        },
      },
    });

    if (!tipo) {
      throw new NotFoundException(`Tipo de alimento con ID ${id} no encontrado`);
    }

    return tipo;
  }

  /**
   * Get all food types for a specific category
   */
  async findByCategory(categoriaId: string): Promise<TipoAlimentoResponseDto[]> {
    const categoria = await this.prisma.categoriaAlimento.findUnique({
      where: { id: categoriaId },
    });

    if (!categoria) {
      throw new NotFoundException(`Categoría con ID ${categoriaId} no encontrada`);
    }

    const tipos = await this.prisma.tipoAlimento.findMany({
      where: {
        categoriaId,
        activo: true,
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

    return tipos;
  }
}
