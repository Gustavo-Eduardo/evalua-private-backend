import { IsString, IsNotEmpty, IsArray, IsOptional } from 'class-validator';

export class CreateCategoriaEvaluacionDto {
  @IsString()
  @IsNotEmpty()
  nombre: string;

  @IsString()
  @IsOptional()
  descripcion?: string;

  @IsArray()
  @IsString({ each: true })
  @IsNotEmpty()
  cualidades: string[]; // Array de nombres de cualidades
}
