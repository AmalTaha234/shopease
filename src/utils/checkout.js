// Checkout form rules. Only FICTIONAL details are used in this demo store.

/** Made-up example details used to pre-fill the checkout form. */
export const EXAMPLE_CUSTOMER = {
  fullName: 'Alex Example',
  email: 'alex@example.com',
  address: '12 Sample Street',
  city: 'Demo City',
};

export const FIELD_LIMITS = {
  fullName: { min: 2, max: 80 },
  email: { max: 120 },
  address: { min: 5, max: 120 },
  city: { min: 2, max: 60 },
};

const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;

/** Remove extra spaces from every field. */
export function normalizeCustomer(values) {
  const clean = (v) => String(v ?? '').trim().replace(/\s+/g, ' ');
  return {
    fullName: clean(values.fullName),
    email: clean(values.email).toLowerCase(),
    address: clean(values.address),
    city: clean(values.city),
  };
}

/** Check the form. Returns an object of error messages, e.g. { email: '…' }. Empty object = valid. */
export function validateCheckoutForm(values) {
  const v = normalizeCustomer(values);
  const errors = {};

  if (!v.fullName) errors.fullName = 'Please enter your full name.';
  else if (v.fullName.length < FIELD_LIMITS.fullName.min) errors.fullName = 'Your name must be at least 2 characters.';
  else if (v.fullName.length > FIELD_LIMITS.fullName.max) errors.fullName = 'Your name must be 80 characters or fewer.';

  if (!v.email) errors.email = 'Please enter your email address.';
  else if (v.email.length > FIELD_LIMITS.email.max || !EMAIL_PATTERN.test(v.email)) {
    errors.email = 'Please enter a valid email address, e.g. name@example.com.';
  }

  if (!v.address) errors.address = 'Please enter a delivery address.';
  else if (v.address.length < FIELD_LIMITS.address.min) errors.address = 'The address must be at least 5 characters.';
  else if (v.address.length > FIELD_LIMITS.address.max) errors.address = 'The address must be 120 characters or fewer.';

  if (!v.city) errors.city = 'Please enter a city.';
  else if (v.city.length < FIELD_LIMITS.city.min) errors.city = 'The city must be at least 2 characters.';
  else if (v.city.length > FIELD_LIMITS.city.max) errors.city = 'The city must be 60 characters or fewer.';

  return errors;
}
