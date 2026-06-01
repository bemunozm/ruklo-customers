import { normalizeEmail } from './email.normalizer';
import { normalizeName } from './name.normalizer';
import { normalizePhone } from './phone.normalizer';
import { normalizeRut } from './rut.normalizer';
import type { NormalizedCustomer, RawCustomer } from './types';

/**
 * Compone los normalizadores de cada campo en un cliente normalizado, con sus
 * flags de calidad y el diagnóstico de qué resultó inválido. No decide aceptar
 * ni rechazar: esa política la aplica quien llama (el service en contexto API,
 * o el seed en contexto ingesta).
 *
 * La clave de identidad para deduplicar es el email normalizado, con el
 * teléfono normalizado como respaldo cuando no hay email.
 */
export function normalizeCustomer(raw: RawCustomer): NormalizedCustomer {
  const name = normalizeName(raw.name ?? '');
  const email = normalizeEmail(raw.email);
  const phone = normalizePhone(raw.phone);
  const rut = normalizeRut(raw.dni);

  const identityKey = email.value ?? phone.value ?? null;

  const invalidEmail = email.wasProvided && !email.isValid;
  const invalidPhone = phone.wasProvided && !phone.isValid;
  const invalidRut = rut.wasProvided && !rut.formatValid;

  return {
    name: name.value,
    email: email.value,
    phone: phone.value,
    dni: rut.value,
    identityKey,
    flags: {
      dniValid: rut.checkDigitValid,
      isTest: email.isTest,
      foreignPhone: phone.isForeign,
      emailAutocorrected: email.autocorrected,
      // Un humano debería revisar si algún campo provisto quedó irrecuperable.
      needsReview: !name.isValidName || invalidEmail || invalidPhone || invalidRut,
    },
    issues: {
      invalidName: !name.isValidName,
      invalidEmail,
      invalidPhone,
      invalidRut,
      noIdentity: identityKey === null,
    },
  };
}
