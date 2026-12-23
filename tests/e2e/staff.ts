import { expect, type Page } from '@playwright/test';
import { execFileSync } from 'node:child_process';
import { randomBytes } from 'node:crypto';

const artisan = (...args: string[]) => execFileSync('php', ['artisan', ...args], { encoding: 'utf8' });

export const newEmail = () => `e2e-${randomBytes(6).toString('hex')}@example.com`;

/** Creates an account the way staff would, and returns its set-password path. */
export function createUser(email: string, name = 'Ada Example'): string {
    const output = artisan('user:create', name, email);
    const link = output.match(/https?:\/\/\S+\/reset-password\/\S+/)?.[0];
    if (!link) throw new Error(`No link in: ${output}`);
    const { pathname, search } = new URL(link);

    return pathname + search;
}

/** Signs in as a new admissions officer of the given branches. */
export async function signInAsStaff(
    page: Page,
    name: string,
    branches: string[],
    permissions = ['admissions.view', 'admissions.decide'],
) {
    const email = newEmail();
    const password = randomBytes(12).toString('hex');
    const setPassword = createUser(email, name);
    artisan(
        'user:access',
        email,
        ...permissions.map((permission) => `--permission=${permission}`),
        ...branches.map((branch) => `--branch=${branch}`),
    );

    await page.goto(setPassword);
    await page.getByLabel('New password', { exact: true }).fill(password);
    await page.getByLabel('Confirm new password').fill(password);
    await page.getByRole('button', { name: 'Save new password' }).click();
    await page.getByLabel('Email or phone number').fill(email);
    await page.getByLabel('Password', { exact: true }).fill(password);
    await page.getByRole('button', { name: 'Sign in' }).click();
    const screens = { 'admissions.view': '/app/admissions', 'students.view': '/app/students' };
    const first = Object.entries(screens).find(([permission]) => permissions.includes(permission));
    await expect(page).toHaveURL(first?.[1] ?? '/app/staff');
}
