import { IsNotEmpty, IsOptional, IsString, MaxLength } from 'class-validator';

/**
 * Entrada del endpoint de creación. La validación de FORMA vive aquí
 * (tipos, presencia, largos). La validación SEMÁNTICA (email/teléfono/RUT
 * realmente válidos) la hace el normalizador en el service, que es la única
 * fuente de verdad y está cubierta por tests.
 */
export class CreateCustomerDto {
  @IsString()
  @IsNotEmpty()
  @MaxLength(200)
  name!: string;

  @IsOptional()
  @IsString()
  @MaxLength(320)
  email?: string;

  @IsOptional()
  @IsString()
  @MaxLength(50)
  phone?: string;

  @IsOptional()
  @IsString()
  @MaxLength(20)
  dni?: string;
}
