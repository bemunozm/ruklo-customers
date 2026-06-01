import type { PhoneResult } from './types';

const CL_COUNTRY = '56';
const CL_MOBILE_LENGTH = 9; // 9 + 8 dígitos
const MIN_DIGITS = 7;

const EMPTY: PhoneResult = { value: null, isValid: false, isForeign: false, wasProvided: false };

/**
 * Normaliza un teléfono a E.164. Reconoce números chilenos en cualquier
 * formato (espacios, guiones, paréntesis, con o sin +56) y los lleva a
 * +569XXXXXXXX. Los números extranjeros válidos se conservan y se marcan.
 * El texto basura ("no tengo", "N/A") y los muy cortos se descartan.
 */
export function normalizePhone(raw: string | null | undefined): PhoneResult {
  const trimmed = (raw ?? '').trim();
  if (trimmed === '') return EMPTY;

  // Cualquier letra implica texto, no un teléfono.
  if (/[a-zA-Z]/.test(trimmed)) return { ...EMPTY, wasProvided: true };

  const hasPlus = trimmed.startsWith('+');
  const digits = trimmed.replace(/\D/g, '');
  if (digits.length < MIN_DIGITS) return { ...EMPTY, wasProvided: true };

  const local = digits.startsWith(CL_COUNTRY) ? digits.slice(CL_COUNTRY.length) : digits;

  // Móvil chileno: 9 dígitos empezando en 9.
  if (local.length === CL_MOBILE_LENGTH && local.startsWith('9')) {
    return { value: `+${CL_COUNTRY}${local}`, isValid: true, isForeign: false, wasProvided: true };
  }

  // Móvil chileno al que le falta el 9 inicial (8 dígitos).
  if (local.length === 8) {
    return { value: `+${CL_COUNTRY}9${local}`, isValid: true, isForeign: false, wasProvided: true };
  }

  // Número internacional explícito (trae + y código de país no chileno).
  if (hasPlus) {
    return { value: `+${digits}`, isValid: true, isForeign: true, wasProvided: true };
  }

  return { ...EMPTY, wasProvided: true };
}
