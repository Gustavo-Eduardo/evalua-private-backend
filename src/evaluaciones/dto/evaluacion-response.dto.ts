import { EvaluacionEstado, TipoEscala } from './create-evaluacion.dto';

export class EvaluacionCualidadDto {
  id: string;
  nombre: string;
  orden: number;
  evaluacionCualidadId?: string;
  tipoEscala?: string;
  numeroEstrellas?: number;
  rangoNumerico?: number;
}

export class EvaluacionCategoriaDto {
  id: string;
  nombre: string;
  orden: number;
  evaluacionCategoriaId?: string;
  cualidades: EvaluacionCualidadDto[];
}

export class EvaluacionResponseDto {
  id: string;
  nombre: string;
  descripcion: string | null;
  estado: EvaluacionEstado;
  tipoEscala: TipoEscala;
  urlAcceso: string;
  codigoQr: string | null;
  tipoAlimentoId: string;
  tipoAlimento: {
    id: string;
    nombre: string;
    icono: string | null;
  };
  categorias: EvaluacionCategoriaDto[];
  usuarioId: string;
  createdAt: Date;
  updatedAt: Date;
  fechaInicio: Date | null;
  fechaCierre: Date | null;
  _count?: {
    respuestas: number;
  };
}

export class EvaluacionListItemDto {
  id: string;
  nombre: string;
  descripcion: string | null;
  estado: EvaluacionEstado;
  tipoEscala: TipoEscala;
  urlAcceso: string;
  tipoAlimento: {
    id: string;
    nombre: string;
    icono: string | null;
  };
  respuestas: number;
  createdAt: Date;
  updatedAt: Date;
}

export class PublicEvaluacionResponseDto {
  id: string;
  nombre: string;
  descripcion: string | null;
  tipoEscala: TipoEscala;
  tipoAlimento: {
    nombre: string;
  };
  categorias: EvaluacionCategoriaDto[];
}
