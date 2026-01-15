import { IsString, IsOptional, IsEnum, IsArray, ValidateNested, IsNotEmpty, IsInt, Min, Max } from 'class-validator';
import { Type } from 'class-transformer';
import { EvaluacionEstado, TipoEscala, CreateEvaluacionCategoriaDto, CualidadConfigDto } from './create-evaluacion.dto';

export class UpdateCualidadConfigDto {
  @IsString()
  @IsNotEmpty()
  evaluacionCualidadId: string;

  @IsString()
  @IsOptional()
  tipoEscala?: string;

  @IsInt()
  @Min(3)
  @Max(7)
  @IsOptional()
  numeroEstrellas?: number;

  @IsInt()
  @Min(5)
  @Max(10)
  @IsOptional()
  rangoNumerico?: number;
}

export class UpdateEvaluacionDto {
  @IsString()
  @IsOptional()
  nombre?: string;

  @IsString()
  @IsOptional()
  descripcion?: string;

  @IsString()
  @IsOptional()
  tipoAlimentoId?: string;

  @IsArray()
  @ValidateNested({ each: true })
  @Type(() => CreateEvaluacionCategoriaDto)
  @IsOptional()
  categorias?: CreateEvaluacionCategoriaDto[];

  @IsArray()
  @ValidateNested({ each: true })
  @Type(() => UpdateCualidadConfigDto)
  @IsOptional()
  cualidadesConfig?: UpdateCualidadConfigDto[];

  @IsEnum(TipoEscala)
  @IsOptional()
  tipoEscala?: TipoEscala;

  @IsEnum(EvaluacionEstado)
  @IsOptional()
  estado?: EvaluacionEstado;
}
