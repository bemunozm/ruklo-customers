import { describe, expect, it } from 'vitest';
import { normalizeEmail } from './email.normalizer';

describe('normalizeEmail', () => {
  it('pasa a minúsculas y recorta', () => {
    const r = normalizeEmail('  MARIA.PEREZ@Gmail.com ');
    expect(r.value).toBe('maria.perez@gmail.com');
    expect(r.isValid).toBe(true);
    expect(r.autocorrected).toBe(false);
  });

  it.each([
    ['tatiana.rios@gmail.con', 'tatiana.rios@gmail.com'],
    ['x@gnail.com', 'x@gmail.com'],
    ['x@gamil.com', 'x@gmail.com'],
    ['x@hotmial.com', 'x@hotmail.com'],
    ['mariajose@gmail', 'mariajose@gmail.com'],
  ])('autocorrige el typo de dominio %s -> %s', (input, expected) => {
    const r = normalizeEmail(input);
    expect(r.value).toBe(expected);
    expect(r.autocorrected).toBe(true);
    expect(r.isValid).toBe(true);
  });

  it('no toca TLDs válidos como .cl o .es', () => {
    expect(normalizeEmail('user@gmail.cl').autocorrected).toBe(false);
    expect(normalizeEmail('user@gmail.es').autocorrected).toBe(false);
  });

  it('marca dominios de prueba', () => {
    expect(normalizeEmail('qa@empresa.test').isTest).toBe(true);
  });

  it.each([
    ['pedropablogmail.com'],
    ['@laura.vega@gmail.com'],
    ['pablo.maturana@@gmail.com'],
    ['lucia.castro@gmail.com@'],
    ['x@x'],
    ['_____________________'],
  ])('rechaza el email estructuralmente inválido "%s"', (input) => {
    const r = normalizeEmail(input);
    expect(r.isValid).toBe(false);
    expect(r.value).toBeNull();
    expect(r.wasProvided).toBe(true);
  });

  it('trata el vacío como no provisto', () => {
    const r = normalizeEmail('');
    expect(r.wasProvided).toBe(false);
    expect(r.value).toBeNull();
  });
});
