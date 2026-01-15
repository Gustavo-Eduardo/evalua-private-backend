import { IsString, IsNotEmpty, IsOptional, IsArray, IsBoolean, IsNumber, Min, Max, ValidateNested } from 'class-validator';
import { Type } from 'class-transformer';

export class CreateRespuestaCualidadDto {
  @IsString()
  @IsNotEmpty()
  evaluacionCualidadId: string;

  @IsNumber()
  @IsOptional()
  @Min(0)
  @Max(100)
  valoracion?: number;

  @IsBoolean()
  @IsOptional()
  noApropiado?: boolean;
}

export class CreateRespuestaDto {
  @IsString()
  @IsNotEmpty()
  evaluacionId: string;

  @IsString()
  @IsOptional()
  identificadorEvaluado?: string;

  @IsString()
  @IsOptional()
  comentario?: string;

  @IsArray()
  @ValidateNested({ each: true })
  @Type(() => CreateRespuestaCualidadDto)
  @IsNotEmpty()
  cualidades: CreateRespuestaCualidadDto[];
}
