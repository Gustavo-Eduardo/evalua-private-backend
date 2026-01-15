export class RespuestaCualidadResponseDto {
  id: string;
  evaluacionCualidadId: string;
  valoracion: number | null;
  noApropiado: boolean;
  cualidad: {
    nombre: string;
  };
}

export class RespuestaResponseDto {
  id: string;
  evaluacionId: string;
  identificadorEvaluado: string | null;
  comentario: string | null;
  respuestasCualidades: RespuestaCualidadResponseDto[];
  createdAt: Date;
}

export class RespuestaListItemDto {
  id: string;
  identificadorEvaluado: string | null;
  comentario: string | null;
  createdAt: Date;
}
