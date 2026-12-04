import { test, expect } from '@playwright/test';

const apiBaseUrl = 'https://jsonplaceholder.typicode.com';

type User = {
  id: number;
  name: string;
  username: string;
  email: string;
  address: {
    street: string;
    suite: string;
    city: string;
    zipcode: string;
    geo: { lat: string; lng: string };
  };
  phone: string;
  website: string;
  company: { name: string; catchPhrase: string; bs: string };
};

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === 'object' && value !== null && !Array.isArray(value);
}

function isNonEmptyString(value: unknown): value is string {
  return typeof value === 'string' && value.trim().length > 0;
}

function isUser(value: unknown): value is User {
  if (!isRecord(value)) return false;

  const address = value.address;
  const company = value.company;
  if (!isRecord(address) || !isRecord(address.geo) || !isRecord(company)) return false;

  return (
    typeof value.id === 'number' && Number.isInteger(value.id) && value.id > 0 &&
    isNonEmptyString(value.name) &&
    isNonEmptyString(value.username) &&
    isNonEmptyString(value.email) &&
    isNonEmptyString(address.street) &&
    isNonEmptyString(address.suite) &&
    isNonEmptyString(address.city) &&
    isNonEmptyString(address.zipcode) &&
    isNonEmptyString(address.geo.lat) &&
    isNonEmptyString(address.geo.lng) &&
    isNonEmptyString(value.phone) &&
    isNonEmptyString(value.website) &&
    isNonEmptyString(company.name) &&
    isNonEmptyString(company.catchPhrase) &&
    isNonEmptyString(company.bs)
  );
}

test('GET /users/1 returns a valid user contract', async ({ request }) => {
  const response = await request.get(`${apiBaseUrl}/users/1`);
  expect(response.status()).toBe(200);
  expect(response.headers()['content-type']).toContain('application/json');

  const user: unknown = await response.json();
  expect(isUser(user)).toBe(true);
  if (!isUser(user)) {
    throw new Error('GET /users/1 returned an invalid user payload.');
  }

  expect(user.id).toBe(1);
});
