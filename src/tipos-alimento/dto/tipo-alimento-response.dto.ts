export class TipoAlimentoResponseDto {
  id: string;
  nombre: string;
  icono: string | null;
  categoriaId: string;
  categoria: {
    id: string;
    nombre: string;
  };
  createdAt: Date;
  updatedAt: Date;
}

export class CategoriaAlimentoResponseDto {
  id: string;
  nombre: string;
  descripcion: string | null;
  tiposAlimento: Array<{
    id: string;
    nombre: string;
    icono: string | null;
  }>;
  createdAt: Date;
  updatedAt: Date;
}
