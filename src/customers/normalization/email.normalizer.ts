import type { EmailResult } from './types';

const EMAIL_RE = /^[^@\s]+@[^@\s]+\.[^@\s]+$/;

// Mapa cerrado de typos de dominio inequívocos. Nunca se tocan TLDs válidos
// (.cl, .es, etc.): solo se corrige lo que no puede ser otra cosa que un error.
const DOMAIN_TYPOS: Record<string, string> = {
  gmail: 'gmail.com',
  'gmail.con': 'gmail.com',
  'gnail.com': 'gmail.com',
  'gamil.com': 'gmail.com',
  'gmial.com': 'gmail.com',
  'gmaill.com': 'gmail.com',
  'hotnail.com': 'hotmail.com',
  'hotmial.com': 'hotmail.com',
  'yaho.com': 'yahoo.com',
};

const TEST_DOMAINS = new Set(['empresa.test']);

/**
 * Normaliza un email: recorta, pasa a minúsculas y autocorrige typos de
 * dominio conocidos. Reporta si quedó estructuralmente válido, si se
 * autocorrigió y si es una cuenta de prueba.
 */
export function normalizeEmail(raw: string | null | undefined): EmailResult {
  const trimmed = (raw ?? '').trim().toLowerCase();
  if (trimmed === '') {
    return { value: null, isValid: false, autocorrected: false, isTest: false, wasProvided: false };
  }

  let candidate = trimmed;
  let autocorrected = false;
  if (candidate.includes('@')) {
    const at = candidate.lastIndexOf('@');
    const local = candidate.slice(0, at);
    const domain = candidate.slice(at + 1);
    const fixed = DOMAIN_TYPOS[domain];
    if (fixed) {
      candidate = `${local}@${fixed}`;
      autocorrected = true;
    }
  }

  const isValid = EMAIL_RE.test(candidate);
  const domain = isValid ? candidate.slice(candidate.lastIndexOf('@') + 1) : '';

  return {
    value: isValid ? candidate : null,
    isValid,
    autocorrected: autocorrected && isValid,
    isTest: TEST_DOMAINS.has(domain),
    wasProvided: true,
  };
}
