import { IsString, IsNotEmpty } from 'class-validator';

export class CreateCualidadDto {
  @IsString()
  @IsNotEmpty()
  nombre: string;

  @IsString()
  @IsNotEmpty()
  categoriaId: string;
}
