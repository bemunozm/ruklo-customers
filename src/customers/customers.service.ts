import { BadRequestException, Injectable } from '@nestjs/common';
import { Customer, Prisma } from '@prisma/client';
import { PrismaService } from '../prisma/prisma.service';
import { toCreateData, toMergeData } from './customer-record';
import { CreateCustomerDto } from './dto/create-customer.dto';
import { SearchCustomersDto } from './dto/search-customers.dto';
import {
  NormalizedCustomer,
  normalizeCustomer,
  normalizeEmail,
  normalizePhone,
  normalizeRut,
} from './normalization';

const SEARCH_LIMIT = 100;

@Injectable()
export class CustomersService {
  constructor(private readonly prisma: PrismaService) {}

  /**
   * Crea un cliente (contexto API). Normaliza, rechaza la entrada inválida y
   * deduplica: si la identidad ya existe, completa los campos faltantes en
   * lugar de crear un duplicado.
   */
  async create(dto: CreateCustomerDto): Promise<Customer> {
    const normalized = normalizeCustomer(dto);
    this.assertAcceptable(normalized);
    return this.upsertByIdentity(normalized);
  }

  /** Busca clientes por filtros combinables; excluye cuentas de prueba por defecto. */
  async search(query: SearchCustomersDto): Promise<Customer[]> {
    return this.prisma.customer.findMany({
      where: this.buildSearchWhere(query),
      orderBy: { name: 'asc' },
      take: SEARCH_LIMIT,
    });
  }

  /** Política de contexto A: no se deja entrar data sucia por la API. */
  private assertAcceptable(normalized: NormalizedCustomer): void {
    const errors: string[] = [];
    if (normalized.issues.invalidName) errors.push('name no parece un nombre válido');
    if (normalized.issues.invalidEmail) errors.push('email tiene un formato inválido');
    if (normalized.issues.invalidPhone) errors.push('phone no es un número válido');
    if (normalized.issues.invalidRut) errors.push('dni no tiene formato de RUT válido');
    if (normalized.issues.noIdentity) errors.push('se requiere al menos un email o teléfono válido');

    if (errors.length > 0) {
      throw new BadRequestException({ message: 'Datos de cliente inválidos', errors });
    }
  }

  private async upsertByIdentity(normalized: NormalizedCustomer): Promise<Customer> {
    const { identityKey } = normalized;
    // Guardia defensiva: assertAcceptable ya descartó el caso noIdentity.
    if (identityKey === null) {
      throw new BadRequestException('se requiere al menos un email o teléfono válido');
    }
    const existing = await this.prisma.customer.findUnique({ where: { identityKey } });

    if (!existing) {
      return this.prisma.customer.create({ data: toCreateData(normalized, identityKey) });
    }
    return this.prisma.customer.update({
      where: { id: existing.id },
      data: toMergeData(existing, normalized),
    });
  }

  private buildSearchWhere(query: SearchCustomersDto): Prisma.CustomerWhereInput {
    const filters: Prisma.CustomerWhereInput[] = [];

    if (!query.includeTest) filters.push({ isTest: false });

    // Los filtros exactos se normalizan igual que al guardar, para que buscar
    // "9 1234 9001" o un email en mayúsculas encuentre el registro guardado.
    if (query.email)
      filters.push({ email: normalizeEmail(query.email).value ?? query.email.trim().toLowerCase() });
    if (query.phone) filters.push({ phone: normalizePhone(query.phone).value ?? query.phone.trim() });
    if (query.dni) filters.push({ dni: normalizeRut(query.dni).value ?? query.dni.trim() });

    if (query.q) {
      filters.push({
        OR: [{ name: { contains: query.q } }, { email: { contains: query.q.toLowerCase() } }],
      });
    }

    return filters.length > 0 ? { AND: filters } : {};
  }
}
