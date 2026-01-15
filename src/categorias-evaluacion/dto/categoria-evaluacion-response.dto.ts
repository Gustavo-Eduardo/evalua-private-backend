export class CualidadResponseDto {
  id: string;
  nombre: string;
  categoriaId: string;
  esPredefinida: boolean;
  usuarioId: string | null;
  createdAt: Date;
  updatedAt: Date;
}

export class CategoriaEvaluacionResponseDto {
  id: string;
  nombre: string;
  descripcion: string | null;
  esPredefinida: boolean;
  usuarioId: string | null;
  cualidades: CualidadResponseDto[];
  createdAt: Date;
  updatedAt: Date;
}

export class CategoriaWithItemsDto {
  title: string;
  items: string[];
  categoriaId?: string;
  cualidadIds?: string[];
}
