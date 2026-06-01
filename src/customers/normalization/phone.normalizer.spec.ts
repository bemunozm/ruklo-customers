import { describe, expect, it } from 'vitest';
import { normalizePhone } from './phone.normalizer';

describe('normalizePhone', () => {
  it.each([
    ['+56912345001', '+56912345001'],
    ['912347001', '+56912347001'],
    ['56912348001', '+56912348001'],
    ['9 1234 9001', '+56912349001'],
    ['(56) 9 1234 9001', '+56912349001'],
    ['+56-9-1235-0001', '+56912350001'],
    ['+56 (9) 1234-9501', '+56912349501'],
    ['(+56)91234-9504', '+56912349504'],
    ['+5691234950 3', '+56912349503'],
  ])('normaliza el teléfono chileno %s -> %s', (input, expected) => {
    const r = normalizePhone(input);
    expect(r.value).toBe(expected);
    expect(r.isValid).toBe(true);
    expect(r.isForeign).toBe(false);
  });

  it.each([['+1 555 234 9505'], ['+34 612 345 678'], ['+39 06 555 9507'], ['+81 90 1234 5678']])(
    'conserva y marca el número extranjero %s',
    (input) => {
      const r = normalizePhone(input);
      expect(r.isValid).toBe(true);
      expect(r.isForeign).toBe(true);
      expect(r.value?.startsWith('+')).toBe(true);
    },
  );

  it.each([['no tengo'], ['sin numero'], ['N/A'], ['---'], ['0'], ['123']])(
    'descarta la basura "%s"',
    (input) => {
      const r = normalizePhone(input);
      expect(r.isValid).toBe(false);
      expect(r.value).toBeNull();
      expect(r.wasProvided).toBe(true);
    },
  );

  it('trata el vacío como no provisto', () => {
    expect(normalizePhone('').wasProvided).toBe(false);
  });
});
