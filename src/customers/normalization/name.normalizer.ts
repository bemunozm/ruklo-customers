import type { NameResult } from './types';

// Partículas que en español van en minúscula dentro de un nombre compuesto.
const PARTICLES = new Set(['de', 'del', 'la', 'las', 'los', 'y', 'da', 'do', 'san']);

const RUT_LIKE = /^\d{1,2}\.?\d{3}\.?\d{3}-?[\dkK]$/;
const DATE_LIKE = /^\d{1,4}([/-]\d{1,2}([/-]\d{1,4})?)?$/;

/**
 * Normaliza un nombre: recorta, colapsa espacios y aplica Title Case
 * preservando acentos y partículas. Marca como inválido lo que claramente
 * no es un nombre (email, RUT, fecha o sin letras suficientes).
 */
export function normalizeName(raw: string): NameResult {
  const collapsed = raw.replace(/\s+/g, ' ').trim();
  const valid = looksLikeName(collapsed);
  return {
    value: valid ? toTitleCase(collapsed) : collapsed,
    isValidName: valid,
  };
}

function looksLikeName(value: string): boolean {
  if (value.includes('@')) return false;
  if (RUT_LIKE.test(value)) return false;
  if (DATE_LIKE.test(value)) return false;
  const letterCount = (value.match(/\p{L}/gu) ?? []).length;
  return letterCount >= 2;
}

function toTitleCase(value: string): string {
  return value
    .toLowerCase()
    .split(' ')
    .map((word, index) =>
      index > 0 && PARTICLES.has(word) ? word : capitalizeFirst(word),
    )
    .join(' ');
}

function capitalizeFirst(word: string): string {
  if (word.length === 0) return word;
  return word[0].toUpperCase() + word.slice(1);
}
