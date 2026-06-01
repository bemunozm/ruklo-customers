import { describe, expect, it } from 'vitest';
import { normalizeRut } from './rut.normalizer';

describe('normalizeRut', () => {
  it('reconoce un RUT con dígito verificador válido', () => {
    // 16456789-3 tiene DV correcto según el algoritmo módulo 11 estándar.
    const r = normalizeRut('16456789-3');
    expect(r.value).toBe('16456789-3');
    expect(r.formatValid).toBe(true);
    expect(r.checkDigitValid).toBe(true);
  });

  it('valida el RUT de referencia 11.111.111-1', () => {
    expect(normalizeRut('11111111-1').checkDigitValid).toBe(true);
  });

  it('normaliza pero marca DV inválido sin descartar', () => {
    const r = normalizeRut('18234567-1'); // DV real esperado: 0
    expect(r.value).toBe('18234567-1');
    expect(r.formatValid).toBe(true);
    expect(r.checkDigitValid).toBe(false);
  });

  it('quita puntos y normaliza la K a mayúscula', () => {
    const r = normalizeRut('15.456.789-k');
    expect(r.value).toBe('15456789-K');
    expect(r.formatValid).toBe(true);
  });

  it('acepta RUT sin guion', () => {
    expect(normalizeRut('169012349').formatValid).toBe(true);
  });

  it('trata el vacío como no provisto', () => {
    const r = normalizeRut('');
    expect(r.wasProvided).toBe(false);
    expect(r.value).toBeNull();
    expect(r.checkDigitValid).toBeNull();
  });

  it('rechaza formato inválido', () => {
    const r = normalizeRut('abc');
    expect(r.formatValid).toBe(false);
    expect(r.value).toBeNull();
  });
});
