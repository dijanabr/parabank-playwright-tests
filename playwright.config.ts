import { defineConfig, devices } from '@playwright/test';
import environments from './data/environments.json';

type EnvironmentName = keyof typeof environments;
const environmentName = (process.env.TEST_ENV ?? 'public') as EnvironmentName;
const environment = environments[environmentName];

if (!environment) {
    throw new Error(`Unknown TEST_ENV "${environmentName}". Use one of: ${Object.keys(environments).join(', ')}`);
}

export default defineConfig({
    testDir: './tests',
    timeout: 60_000,
    expect: { timeout: 10_000 },
    fullyParallel: false,
    forbidOnly: !!process.env.CI,
    retries: process.env.CI ? 1 : 0,
    workers: process.env.CI ? 2 : undefined,
    reporter: [
        ['list'],
        ['html', { open: 'never' }],
    ],

    use: {
        baseURL: environment.baseURL,
        trace: 'retain-on-failure',
        screenshot: 'only-on-failure',
        video: 'retain-on-failure',
    },

    projects: [
        {
            name: 'chromium',
            use: { ...devices['Desktop Chrome'] },
        },
        {
            name: 'firefox',
            use: { ...devices['Desktop Firefox'] },
            testIgnore: '**/api/**',
        },
        {
            name: 'webkit',
            use: { ...devices['Desktop Safari'] },
            testIgnore: '**/api/**',
        },
    ],
});
