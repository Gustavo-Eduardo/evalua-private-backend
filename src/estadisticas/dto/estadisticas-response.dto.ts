export class CualidadEstadisticaDto {
  nombre: string;
  promedio: number | null;
  minimo: number | null;
  maximo: number | null;
  totalRespuestas: number;
  noApropiados: number;
  distribucion: Record<string, number>;
}

export class CategoriaEstadisticaDto {
  nombre: string;
  cualidades: CualidadEstadisticaDto[];
}

export class EstadisticasResponseDto {
  evaluacionId: string;
  evaluacionNombre: string;
  totalRespuestas: number;
  categorias: CategoriaEstadisticaDto[];
}

export class ResumenEstadisticasDto {
  evaluacionId: string;
  totalRespuestas: number;
  promedioGeneral: number | null;
  categoriasMejorValoradas: Array<{
    nombre: string;
    promedio: number;
  }>;
}
