import { describe, expect, it } from 'vitest';
import { EXAMPLE_CUSTOMER, normalizeCustomer, validateCheckoutForm } from './checkout.js';

describe('validateCheckoutForm', () => {
  it('accepts the example (fictional) details', () => {
    expect(validateCheckoutForm(EXAMPLE_CUSTOMER)).toEqual({});
  });

  it('requires every field', () => {
    const errors = validateCheckoutForm({ fullName: '', email: '  ', address: '', city: '' });
    expect(Object.keys(errors).sort()).toEqual(['address', 'city', 'email', 'fullName']);
    expect(errors.fullName).toMatch(/full name/i);
  });

  it('rejects invalid email addresses', () => {
    for (const email of ['alex', 'alex@', 'alex@example', 'alex example@test.com', '@example.com']) {
      expect(validateCheckoutForm({ ...EXAMPLE_CUSTOMER, email }).email, email).toMatch(/valid email/i);
    }
  });

  it('checks minimum and maximum lengths', () => {
    expect(validateCheckoutForm({ ...EXAMPLE_CUSTOMER, fullName: 'A' }).fullName).toMatch(/at least/);
    expect(validateCheckoutForm({ ...EXAMPLE_CUSTOMER, address: 'x'.repeat(121) }).address).toMatch(/120/);
    expect(validateCheckoutForm({ ...EXAMPLE_CUSTOMER, city: 'X' }).city).toMatch(/at least/);
  });
});

describe('normalizeCustomer', () => {
  it('trims spaces and lower-cases the email', () => {
    expect(normalizeCustomer({ fullName: '  Alex   Example ', email: ' ALEX@Example.com ', address: ' 1  Road ', city: 'Town ' })).toEqual({
      fullName: 'Alex Example',
      email: 'alex@example.com',
      address: '1 Road',
      city: 'Town',
    });
  });
});
