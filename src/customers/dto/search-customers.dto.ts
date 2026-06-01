import { Transform } from 'class-transformer';
import { IsBoolean, IsOptional, IsString, MaxLength } from 'class-validator';

/** Filtros del endpoint de búsqueda. Todos opcionales y combinables (AND). */
export class SearchCustomersDto {
  /** Texto libre: busca coincidencia parcial en nombre o email. */
  @IsOptional()
  @IsString()
  @MaxLength(200)
  q?: string;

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

  /** Por defecto las cuentas de prueba (isTest) quedan fuera de los resultados. */
  @IsOptional()
  @Transform(({ value }) => value === 'true' || value === true)
  @IsBoolean()
  includeTest?: boolean = false;
}
