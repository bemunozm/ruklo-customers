import type { RutResult } from './types';

const RUT_SHAPE = /^(\d{7,8})-?([\dK])$/;

const EMPTY: RutResult = { value: null, formatValid: false, checkDigitValid: null, wasProvided: false };

/**
 * Normaliza un RUT chileno a su forma canónica XXXXXXXX-DV (sin puntos, K
 * mayúscula) y calcula si el dígito verificador es correcto. NO bloquea por
 * DV inválido: el 91% de la base lo tiene mal (RUTs sintéticos), así que el
 * resultado del cálculo se reporta como señal, no como veredicto.
 */
export function normalizeRut(raw: string | null | undefined): RutResult {
  const cleaned = (raw ?? '').trim().toUpperCase().replace(/[.\s]/g, '');
  if (cleaned === '') return EMPTY;

  const match = RUT_SHAPE.exec(cleaned);
  if (!match) return { ...EMPTY, wasProvided: true };

  const [, body, checkDigit] = match;
  return {
    value: `${body}-${checkDigit}`,
    formatValid: true,
    checkDigitValid: computeCheckDigit(body) === checkDigit,
    wasProvided: true,
  };
}

/** Algoritmo módulo 11 estándar del RUT chileno. */
function computeCheckDigit(body: string): string {
  let sum = 0;
  let multiplier = 2;
  for (let i = body.length - 1; i >= 0; i--) {
    sum += Number(body[i]) * multiplier;
    multiplier = multiplier === 7 ? 2 : multiplier + 1;
  }
  const remainder = 11 - (sum % 11);
  if (remainder === 11) return '0';
  if (remainder === 10) return 'K';
  return String(remainder);
}
