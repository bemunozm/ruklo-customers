import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { PrismaClient } from '@prisma/client';
import { parse } from 'csv-parse/sync';
import { toCreateData, toMergeData } from '../src/customers/customer-record';
import { normalizeCustomer } from '../src/customers/normalization';

/**
 * Ingesta de la data legacy del CSV (contexto B).
 *
 * A diferencia de la API, acá NO se rechaza: la data ya existe en producción.
 * Se normaliza lo recuperable y se marca lo dudoso (needsReview y demás flags)
 * sin perder registros. La deduplicación es por identityKey (email o, si falta,
 * teléfono); las filas sin identidad recuperable reciben una clave legacy.
 */

interface CsvRow {
  name: string;
  email: string;
  phone: string;
  dni: string;
}

const prisma = new PrismaClient();

async function main(): Promise<void> {
  const csvPath = join(__dirname, '..', 'data', 'customers.csv');
  const rows = parse(readFileSync(csvPath, 'utf-8'), {
    columns: true,
    skip_empty_lines: true,
    trim: false,
  }) as CsvRow[];

  // Idempotente: re-ejecutar el seed deja la BD en el mismo estado.
  await prisma.customer.deleteMany();

  const summary = {
    total: rows.length,
    created: 0,
    merged: 0,
    needsReview: 0,
    isTest: 0,
    foreignPhone: 0,
    emailAutocorrected: 0,
    noIdentityFallback: 0,
  };

  for (let i = 0; i < rows.length; i++) {
    const normalized = normalizeCustomer(rows[i]);

    let identityKey = normalized.identityKey;
    const usedFallback = identityKey === null;
    if (identityKey === null) {
      identityKey = `legacy:${i}`;
      summary.noIdentityFallback++;
    }

    const existing = await prisma.customer.findUnique({ where: { identityKey } });
    if (existing === null) {
      const data = toCreateData(normalized, identityKey);
      if (usedFallback) data.needsReview = true; // sin identidad => merece revisión
      await prisma.customer.create({ data });
      summary.created++;
    } else {
      await prisma.customer.update({ where: { id: existing.id }, data: toMergeData(existing, normalized) });
      summary.merged++;
    }

    if (normalized.flags.needsReview || usedFallback) summary.needsReview++;
    if (normalized.flags.isTest) summary.isTest++;
    if (normalized.flags.foreignPhone) summary.foreignPhone++;
    if (normalized.flags.emailAutocorrected) summary.emailAutocorrected++;
  }

  console.log('Ingesta del CSV completada:');
  console.table(summary);
}

main()
  .catch((error: unknown) => {
    console.error('Error en el seed:', error);
    process.exitCode = 1;
  })
  .finally(() => {
    void prisma.$disconnect();
  });
