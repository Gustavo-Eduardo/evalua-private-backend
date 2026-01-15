import {
  Injectable,
  NotFoundException,
  ForbiddenException,
} from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';
import {
  EstadisticasResponseDto,
  ResumenEstadisticasDto,
} from './dto/estadisticas-response.dto';

@Injectable()
export class EstadisticasService {
  constructor(private prisma: PrismaService) {}

  async getEstadisticas(
    userId: string,
    evaluacionId: string,
  ): Promise<EstadisticasResponseDto> {
    const evaluacion = await this.prisma.evaluacion.findUnique({
      where: { id: evaluacionId },
      include: {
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

    if (!evaluacion) {
      throw new NotFoundException('Evaluación no encontrada');
    }

    if (evaluacion.usuarioId !== userId) {
      throw new ForbiddenException(
        'No tienes permiso para ver estas estadísticas',
      );
    }

    const totalRespuestas = await this.prisma.respuesta.count({
      where: { evaluacionId },
    });

    const categorias = await Promise.all(
      evaluacion.categorias.map(async (ec) => {
        const cualidades = await Promise.all(
          ec.cualidades.map(async (eq) => {
            const respuestasCualidad = await this.prisma.respuestaCualidad.findMany({
              where: {
                evaluacionCualidadId: eq.id,
              },
            });

            const respuestasValidas = respuestasCualidad.filter(
              (rc) => !rc.noApropiado && rc.valoracion !== null,
            );

            const noApropiados = respuestasCualidad.filter(
              (rc) => rc.noApropiado,
            ).length;

            let promedio: number | null = null;
            let minimo: number | null = null;
            let maximo: number | null = null;
            const distribucion: Record<string, number> = {};

            if (respuestasValidas.length > 0) {
              const valores = respuestasValidas.map((rc) => rc.valoracion!);
              promedio =
                valores.reduce((a, b) => a + b, 0) / valores.length;
              minimo = Math.min(...valores);
              maximo = Math.max(...valores);

              valores.forEach((valor) => {
                const key = valor.toString();
                distribucion[key] = (distribucion[key] || 0) + 1;
              });
            }

            return {
              nombre: eq.cualidad.nombre,
              promedio,
              minimo,
              maximo,
              totalRespuestas: respuestasValidas.length,
              noApropiados,
              distribucion,
            };
          }),
        );

        return {
          nombre: ec.categoria.nombre,
          cualidades,
        };
      }),
    );

    return {
      evaluacionId: evaluacion.id,
      evaluacionNombre: evaluacion.nombre,
      totalRespuestas,
      categorias,
    };
  }

  async getResumen(
    userId: string,
    evaluacionId: string,
  ): Promise<ResumenEstadisticasDto> {
    const estadisticas = await this.getEstadisticas(userId, evaluacionId);

    const promedios: number[] = [];

    estadisticas.categorias.forEach((cat) => {
      cat.cualidades.forEach((cual) => {
        if (cual.promedio !== null) {
          promedios.push(cual.promedio);
        }
      });
    });

    const promedioGeneral =
      promedios.length > 0
        ? promedios.reduce((a, b) => a + b, 0) / promedios.length
        : null;

    const categoriaPromedios = estadisticas.categorias.map((cat) => {
      const catPromedios = cat.cualidades
        .map((c) => c.promedio)
        .filter((p): p is number => p !== null);

      const catPromedio =
        catPromedios.length > 0
          ? catPromedios.reduce((a, b) => a + b, 0) / catPromedios.length
          : 0;

      return {
        nombre: cat.nombre,
        promedio: catPromedio,
      };
    });

    const categoriasMejorValoradas = categoriaPromedios
      .filter((c) => c.promedio > 0)
      .sort((a, b) => b.promedio - a.promedio)
      .slice(0, 3);

    return {
      evaluacionId: estadisticas.evaluacionId,
      totalRespuestas: estadisticas.totalRespuestas,
      promedioGeneral,
      categoriasMejorValoradas,
    };
  }
}
