import { describe, expect, it } from 'vitest';
import { normalizeCustomer } from './customer.normalizer';

describe('normalizeCustomer', () => {
  it('normaliza todos los campos y usa el email como identidad', () => {
    const r = normalizeCustomer({
      name: 'andrea vega',
      email: 'Andrea.Vega@gmail.com',
      phone: '9 1235 4001',
      dni: '18555888-8',
    });
    expect(r.name).toBe('Andrea Vega');
    expect(r.email).toBe('andrea.vega@gmail.com');
    expect(r.phone).toBe('+56912354001');
    expect(r.dni).toBe('18555888-8');
    expect(r.identityKey).toBe('andrea.vega@gmail.com');
    expect(r.flags.needsReview).toBe(false);
  });

  it('usa el teléfono como identidad cuando no hay email', () => {
    const r = normalizeCustomer({ name: 'Raul Salinas', email: '', phone: '+56912398003' });
    expect(r.identityKey).toBe('+56912398003');
    expect(r.issues.noIdentity).toBe(false);
  });

  it('marca needsReview cuando el email provisto es inválido', () => {
    const r = normalizeCustomer({ name: 'Tania Donoso', email: 'x@x', phone: '+56912397003' });
    expect(r.email).toBeNull();
    expect(r.issues.invalidEmail).toBe(true);
    expect(r.flags.needsReview).toBe(true);
    expect(r.identityKey).toBe('+56912397003');
  });

  it('NO marca needsReview por DV de RUT inválido (es esperado)', () => {
    const r = normalizeCustomer({
      name: 'Camila Rojas',
      email: 'camila.rojas@gmail.com',
      dni: '18234567-1',
    });
    expect(r.flags.dniValid).toBe(false);
    expect(r.flags.needsReview).toBe(false);
  });

  it('propaga los flags de autocorrección, test y extranjero', () => {
    const auto = normalizeCustomer({ name: 'A B', email: 'a.b@gmail.con' });
    expect(auto.flags.emailAutocorrected).toBe(true);

    const test = normalizeCustomer({ name: 'QA Account', email: 'qa@empresa.test' });
    expect(test.flags.isTest).toBe(true);

    const foreign = normalizeCustomer({ name: 'John Doe', phone: '+1 555 234 9505' });
    expect(foreign.flags.foreignPhone).toBe(true);
  });

  it('detecta cuando no hay identidad posible', () => {
    const r = normalizeCustomer({ name: 'Sin Contacto', email: 'no-arroba', phone: 'no tengo' });
    expect(r.issues.noIdentity).toBe(true);
    expect(r.identityKey).toBeNull();
  });
});
