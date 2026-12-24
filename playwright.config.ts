import { defineConfig, devices } from '@playwright/test';
import { mailPort, registerPassword } from './tests/setup';

const port = Number(process.env.PORT ?? 3100);
const external = process.env.BASE_URL;

export default defineConfig({
  testDir: './tests',
  fullyParallel: true,
  workers: '40%',
  reporter: 'line',
  timeout: 45_000,
  expect: { timeout: 10_000 },
  use: { baseURL: external ?? `http://localhost:${port}`, locale: 'pt-MZ' },
  projects: [
    { name: 'desktop', use: { ...devices['Desktop Chrome'], viewport: { width: 1280, height: 800 }, locale: 'pt-MZ' } },
    { name: 'phone', use: { ...devices['Pixel 7'], locale: 'pt-MZ' } },
  ],
  // Tests run against the production build. The email service is a stand-in on this
  // machine and the database lives in memory, so nothing ever leaves the computer.
  webServer: external
    ? undefined
    : [
        { command: `node tests/mail-server.mjs ${mailPort}`, port: mailPort, reuseExistingServer: true },
        {
          command: `npm run start -- --port ${port}`,
          port,
          reuseExistingServer: true,
          env: {
            RESEND_API_KEY: 'test-only',
            RESEND_API_URL: `http://localhost:${mailPort}/emails`,
            ENQUIRY_TO: 'escritorio@example.com',
            DATABASE_URL: 'pglite:memory://',
            FORM_SECRET: 'test-only-secret',
            REGISTER_PASSWORD: registerPassword,
          },
        },
      ],
});
