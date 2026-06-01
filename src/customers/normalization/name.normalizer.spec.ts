import { describe, expect, it } from 'vitest';
import { normalizeName } from './name.normalizer';

describe('normalizeName', () => {
  it('aplica Title Case a nombres en minúsculas', () => {
    const r = normalizeName('andres castro');
    expect(r.value).toBe('Andres Castro');
    expect(r.isValidName).toBe(true);
  });

  it('aplica Title Case a nombres en mayúsculas', () => {
    expect(normalizeName('JUAN SOTO').value).toBe('Juan Soto');
  });

  it('preserva acentos', () => {
    expect(normalizeName('andrés lópez').value).toBe('Andrés López');
  });

  it('recorta y colapsa espacios', () => {
    expect(normalizeName('  maria   jose  ').value).toBe('Maria Jose');
  });

  it('deja las partículas en minúscula salvo al inicio', () => {
    expect(normalizeName('juan de la cruz').value).toBe('Juan de la Cruz');
  });

  it.each([
    ['PEPE@gmail.com'],
    ['admin@empresa.test'],
    ['12.345.678-9'],
    ['17890123-4'],
    ['01/01/1985'],
    ['1990'],
    ['-'],
    ['???'],
  ])('marca "%s" como no-nombre', (input) => {
    expect(normalizeName(input).isValidName).toBe(false);
  });

  it('acepta nombres válidos cortos pero no basura de 1 letra', () => {
    expect(normalizeName('Ana').isValidName).toBe(true);
    expect(normalizeName('x').isValidName).toBe(false);
  });
});
