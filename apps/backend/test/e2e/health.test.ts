import { randomUUID } from 'node:crypto';
import { expect, it } from 'vitest';

it.skipIf(!process.env.TEST_DATABASE_URL)('supports database health, sign-up, sign-in, and sessions', async () => {
  process.env.DATABASE_URL = process.env.TEST_DATABASE_URL;
  const { createApp } = await import('../../src/app.js');
  const { prisma } = await import('../../src/lib/prisma.js');
  const app = createApp();
  const email = `upgrade-${randomUUID()}@example.test`;
  const password = 'upgrade-test-password';
  const headers = { 'Content-Type': 'application/json', Origin: 'http://localhost:5173' };
  try {
    expect((await app.request('/health')).status).toBe(200);
    const signup = await app.request('/api/auth/sign-up/email', {
      method: 'POST', headers, body: JSON.stringify({ name: 'Upgrade Test', email, password })
    });
    expect(signup.status, await signup.text()).toBe(200);
    const signin = await app.request('/api/auth/sign-in/email', {
      method: 'POST', headers, body: JSON.stringify({ email, password })
    });
    expect(signin.status).toBe(200);
    const cookie = signin.headers.getSetCookie().map((value) => value.split(';')[0]).join('; ');
    const protectedResponse = await app.request('/api/protected', { headers: { Cookie: cookie } });
    expect(protectedResponse.status).toBe(200);
    expect((await protectedResponse.json()).user.email).toBe(email);
  } finally {
    await prisma.user.deleteMany({ where: { email } });
    await prisma.$disconnect();
  }
});
