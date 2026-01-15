import { Injectable, NotFoundException, ForbiddenException } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';
import {
  CategoriaEvaluacionResponseDto,
  CategoriaWithItemsDto,
} from './dto/categoria-evaluacion-response.dto';
import { CreateCategoriaEvaluacionDto } from './dto/create-categoria-evaluacion.dto';

@Injectable()
export class CategoriasEvaluacionService {
  constructor(private prisma: PrismaService) {}

  /**
   * Get all evaluation categories with their criteria
   */
  async findAll(): Promise<CategoriaEvaluacionResponseDto[]> {
    const categorias = await this.prisma.categoriaEvaluacion.findMany({
      where: {
        esPredefinida: true,
      },
      include: {
        cualidades: {
          where: {
            esPredefinida: true,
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
   * Get a single evaluation category by ID
   */
  async findOne(id: string): Promise<CategoriaEvaluacionResponseDto> {
    const categoria = await this.prisma.categoriaEvaluacion.findUnique({
      where: { id },
      include: {
        cualidades: {
          orderBy: {
            nombre: 'asc',
          },
        },
      },
    });

    if (!categoria) {
      throw new NotFoundException(
        `Categoría de evaluación con ID ${id} no encontrada`,
      );
    }

    return categoria;
  }

  /**
   * Get evaluation categories for a specific food type
   * Returns both recommended categories for the food type and "otras categorias"
   */
  async findByTipoAlimento(
    tipoAlimentoId: string,
    userId?: string,
  ): Promise<{
    recomendadas: CategoriaWithItemsDto[];
    otras: CategoriaWithItemsDto[];
    personalizadas?: CategoriaWithItemsDto[];
  }> {
    const tipoAlimento = await this.prisma.tipoAlimento.findUnique({
      where: { id: tipoAlimentoId },
    });

    if (!tipoAlimento) {
      throw new NotFoundException(
        `Tipo de alimento con ID ${tipoAlimentoId} no encontrado`,
      );
    }

    const recomendadas = await this.prisma.tipoAlimentoCategoria.findMany({
      where: {
        tipoAlimentoId: tipoAlimentoId,
        esRecomendada: true,
      },
      include: {
        categoria: {
          include: {
            cualidades: {
              where: {
                esPredefinida: true,
              },
              orderBy: {
                nombre: 'asc',
              },
            },
          },
        },
      },
      orderBy: {
        orden: 'asc',
      },
    });

    const otras = await this.prisma.categoriaEvaluacion.findMany({
      where: {
        esPredefinida: true,
        NOT: {
          tiposAlimento: {
            some: {
              tipoAlimentoId: tipoAlimentoId,
            },
          },
        },
      },
      include: {
        cualidades: {
          where: {
            esPredefinida: true,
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

    const recomendadasDto: CategoriaWithItemsDto[] = recomendadas.map((ta) => ({
      title: ta.categoria.nombre,
      items: ta.categoria.cualidades.map((c) => c.nombre),
      categoriaId: ta.categoria.id,
      cualidadIds: ta.categoria.cualidades.map((c) => c.id),
    }));

    const otrasDto: CategoriaWithItemsDto[] = otras.map((cat) => ({
      title: cat.nombre,
      items: cat.cualidades.map((c) => c.nombre),
      categoriaId: cat.id,
      cualidadIds: cat.cualidades.map((c) => c.id),
    }));

    const result: {
      recomendadas: CategoriaWithItemsDto[];
      otras: CategoriaWithItemsDto[];
      personalizadas?: CategoriaWithItemsDto[];
    } = {
      recomendadas: recomendadasDto,
      otras: otrasDto,
    };

    // If userId is provided, also get user's custom categories
    if (userId) {
      const personalizadas = await this.prisma.categoriaEvaluacion.findMany({
        where: {
          esPredefinida: false,
          usuarioId: userId,
        },
        include: {
          cualidades: {
            orderBy: {
              nombre: 'asc',
            },
          },
        },
        orderBy: {
          nombre: 'asc',
        },
      });

      result.personalizadas = personalizadas.map((cat) => ({
        title: cat.nombre,
        items: cat.cualidades.map((c) => c.nombre),
        categoriaId: cat.id,
        cualidadIds: cat.cualidades.map((c) => c.id),
      }));
    }

    return result;
  }

  /**
   * Get evaluation categories by food type name (e.g., 'cerveza', 'vino')
   */
  async findByTipoAlimentoNombre(
    tipoNombre: string,
    userId?: string,
  ): Promise<{
    recomendadas: CategoriaWithItemsDto[];
    otras: CategoriaWithItemsDto[];
    personalizadas?: CategoriaWithItemsDto[];
  }> {
    // Find food type by name
    const tipoAlimento = await this.prisma.tipoAlimento.findFirst({
      where: {
        nombre: {
          equals: tipoNombre,
          mode: 'insensitive',
        },
      },
    });

    if (!tipoAlimento) {
      throw new NotFoundException(
        `Tipo de alimento "${tipoNombre}" no encontrado`,
      );
    }

    return this.findByTipoAlimento(tipoAlimento.id, userId);
  }

  /**
   * Create a custom evaluation category with qualities
   */
  async create(
    userId: string,
    createDto: CreateCategoriaEvaluacionDto,
  ): Promise<CategoriaWithItemsDto> {
    // Create the category and its qualities in a transaction
    const result = await this.prisma.$transaction(async (prisma) => {
      // Create the category
      const categoria = await prisma.categoriaEvaluacion.create({
        data: {
          nombre: createDto.nombre,
          descripcion: createDto.descripcion,
          esPredefinida: false,
          usuarioId: userId,
        },
      });

      // Create the qualities
      const cualidades = await Promise.all(
        createDto.cualidades.map((nombreCualidad) =>
          prisma.cualidad.create({
            data: {
              nombre: nombreCualidad,
              esPredefinida: false,
              usuarioId: userId,
              categoriaId: categoria.id,
            },
          }),
        ),
      );

      return { categoria, cualidades };
    });

    // Return the formatted response
    return {
      title: result.categoria.nombre,
      items: result.cualidades.map((c) => c.nombre),
      categoriaId: result.categoria.id,
      cualidadIds: result.cualidades.map((c) => c.id),
    };
  }

  /**
   * Delete a custom evaluation category
   * Only allows deleting user's own custom categories
   */
  async delete(
    userId: string,
    categoriaId: string,
  ): Promise<{ message: string }> {
    const categoria = await this.prisma.categoriaEvaluacion.findUnique({
      where: { id: categoriaId },
    });

    if (!categoria) {
      throw new NotFoundException(
        `Categoría con ID ${categoriaId} no encontrada`,
      );
    }

    // Check if it's a custom category and belongs to the user
    if (categoria.esPredefinida) {
      throw new ForbiddenException(
        'No se pueden eliminar categorías predefinidas',
      );
    }

    if (categoria.usuarioId !== userId) {
      throw new ForbiddenException(
        'No tienes permisos para eliminar esta categoría',
      );
    }

    // Delete the category (cualidades will be deleted by cascade)
    await this.prisma.categoriaEvaluacion.delete({
      where: { id: categoriaId },
    });

    return {
      message: `Categoría "${categoria.nombre}" eliminada exitosamente`,
    };
  }
}
