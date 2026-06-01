import { Customer, Prisma } from '@prisma/client';
import type { NormalizedCustomer } from './normalization';

/**
 * Mapeos puros de un cliente normalizado a la forma que espera Prisma.
 * Se comparten entre el service (API) y el seed (ingesta) para no duplicar
 * la lógica de qué se guarda y cómo se mergea.
 */

export function toCreateData(
  normalized: NormalizedCustomer,
  identityKey: string,
): Prisma.CustomerCreateInput {
  return {
    name: normalized.name,
    email: normalized.email,
    phone: normalized.phone,
    dni: normalized.dni,
    identityKey,
    dniValid: normalized.flags.dniValid,
    needsReview: normalized.flags.needsReview,
    isTest: normalized.flags.isTest,
    foreignPhone: normalized.flags.foreignPhone,
    emailAutocorrected: normalized.flags.emailAutocorrected,
  };
}

/** Completa únicamente los campos que faltaban; nunca sobrescribe datos existentes. */
export function toMergeData(existing: Customer, incoming: NormalizedCustomer): Prisma.CustomerUpdateInput {
  const data: Prisma.CustomerUpdateInput = {};

  if (!existing.email && incoming.email) {
    data.email = incoming.email;
    data.isTest = incoming.flags.isTest;
    data.emailAutocorrected = incoming.flags.emailAutocorrected;
  }
  if (!existing.phone && incoming.phone) {
    data.phone = incoming.phone;
    data.foreignPhone = incoming.flags.foreignPhone;
  }
  if (!existing.dni && incoming.dni) {
    data.dni = incoming.dni;
    data.dniValid = incoming.flags.dniValid;
  }
  return data;
}
