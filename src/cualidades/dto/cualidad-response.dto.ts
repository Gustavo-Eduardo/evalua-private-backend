export class CualidadResponseDto {
  id: string;
  nombre: string;
  categoriaId: string;
  esPredefinida: boolean;
  usuarioId: string | null;
  categoria: {
    id: string;
    nombre: string;
  };
  createdAt: Date;
  updatedAt: Date;
}
