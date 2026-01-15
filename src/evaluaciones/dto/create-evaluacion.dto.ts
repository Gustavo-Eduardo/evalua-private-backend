import { IsString, IsNotEmpty, IsOptional, IsEnum, IsArray, ValidateNested, IsInt, Min, Max } from 'class-validator';
import { Type } from 'class-transformer';

export enum EvaluacionEstado {
  BORRADOR = 'BORRADOR',
  ACTIVA = 'ACTIVA',
  EN_PROGRESO = 'EN_PROGRESO',
  CERRADA = 'CERRADA',
}

export enum TipoEscala {
  ESTRELLAS_3 = 'ESTRELLAS_3',
  ESTRELLAS_5 = 'ESTRELLAS_5',
  ESTRELLAS_7 = 'ESTRELLAS_7',
  DESLIZADOR = 'DESLIZADOR',
}

export class CualidadConfigDto {
  @IsString()
  @IsNotEmpty()
  cualidadId: string;

  @IsString()
  @IsOptional()
  tipoEscala?: string; // "Estrellas", "Numerica", "Likert", "Hedonica"

  @IsInt()
  @Min(3)
  @Max(7)
  @IsOptional()
  numeroEstrellas?: number; // 3, 5, or 7

  @IsInt()
  @Min(5)
  @Max(10)
  @IsOptional()
  rangoNumerico?: number; // 5 or 10
}

export class CreateEvaluacionCategoriaDto {
  @IsString()
  @IsNotEmpty()
  categoriaId: string;

  @IsArray()
  @IsNotEmpty()
  cualidadIds: string[];

  @IsArray()
  @ValidateNested({ each: true })
  @Type(() => CualidadConfigDto)
  @IsOptional()
  cualidadesConfig?: CualidadConfigDto[];
}

export class CreateEvaluacionDto {
  @IsString()
  @IsNotEmpty()
  nombre: string;

  @IsString()
  @IsOptional()
  descripcion?: string;

  @IsString()
  @IsNotEmpty()
  tipoAlimentoId: string;

  @IsArray()
  @ValidateNested({ each: true })
  @Type(() => CreateEvaluacionCategoriaDto)
  @IsNotEmpty()
  categorias: CreateEvaluacionCategoriaDto[];

  @IsEnum(TipoEscala)
  @IsOptional()
  tipoEscala?: TipoEscala;

  @IsEnum(EvaluacionEstado)
  @IsOptional()
  estado?: EvaluacionEstado;
}
