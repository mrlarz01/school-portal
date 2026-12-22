import { defineConfig } from '@playwright/test';

const url = 'http://127.0.0.1:8123';

export default defineConfig({
    testDir: 'tests/e2e',
    fullyParallel: true,
    forbidOnly: !!process.env.CI,
    reporter: 'list',
    use: { baseURL: url, trace: 'retain-on-failure' },
    // Both need a migrated, seeded database and a finished "npm run build".
    webServer: [
        {
            command: 'php artisan serve --host=127.0.0.1 --port=8123',
            url: `${url}/up`,
            env: { APP_URL: url, INERTIA_SSR_THROW_ON_ERROR: 'true' },
            reuseExistingServer: false,
        },
        {
            // Turns pages into HTML before they are sent.
            command: 'node bootstrap/ssr/app.js',
            url: 'http://127.0.0.1:13714/health',
            reuseExistingServer: false,
        },
    ],
});
