import { expect, test } from '@playwright/test';
import { execFileSync } from 'node:child_process';
import { randomBytes } from 'node:crypto';

/** Creates an account the way staff would, and returns its set-password path. */
function createUser(email: string): string {
    const output = execFileSync('php', ['artisan', 'user:create', 'Ada Example', email], {
        encoding: 'utf8',
    });
    const link = output.match(/https?:\/\/\S+\/reset-password\/\S+/)?.[0];
    if (!link) throw new Error(`No link in: ${output}`);
    const { pathname, search } = new URL(link);

    return pathname + search;
}

test('a new user sets a password, signs in, and signs out', async ({ page }) => {
    const email = `e2e-${randomBytes(6).toString('hex')}@example.com`;
    const password = randomBytes(12).toString('hex');

    await page.goto(createUser(email));
    await page.getByLabel('New password', { exact: true }).fill(password);
    await page.getByLabel('Confirm new password').fill('something else');
    await page.getByRole('button', { name: 'Save new password' }).click();
    await expect(page.getByText('The two passwords do not match.')).toBeVisible();

    await page.getByLabel('New password', { exact: true }).fill(password);
    await page.getByLabel('Confirm new password').fill(password);
    await page.getByRole('button', { name: 'Save new password' }).click();
    await expect(page.getByRole('status')).toHaveText(
        'Your password has been changed. Sign in with the new one.',
    );

    // Keyboard only from here to the portal.
    await page.getByLabel('Email or phone number').focus();
    await page.keyboard.type(email);
    await page.keyboard.press('Tab');
    await page.keyboard.type('wrong password');
    await page.keyboard.press('Enter');
    await expect(page.getByLabel('Email or phone number')).toHaveAccessibleDescription(
        'That login and password do not match. Check both and try again.',
    );
    await expect(page.getByLabel('Email or phone number')).toHaveValue(email);
    await expect(page.getByLabel('Password', { exact: true })).toHaveValue('');

    await page.getByLabel('Password', { exact: true }).focus();
    await page.keyboard.type(password);
    await page.keyboard.press('Enter');
    await expect(page).toHaveURL('/app');
    await expect(page.getByText('You are signed in as Ada Example.')).toBeVisible();

    await page.getByRole('button', { name: 'Sign out' }).click();
    await expect(page).toHaveURL('/login');
    await page.goto('/app/students');
    await expect(page).toHaveURL('/login');
});

test('an empty sign-in names both missing fields', async ({ page }) => {
    await page.goto('/login');
    await page.getByRole('button', { name: 'Sign in' }).click();
    await expect(page.getByText('Enter your email or phone number.')).toBeVisible();
    await expect(page.getByText('Enter your password.')).toBeVisible();
});

test('recovery gives a neutral answer, and a bad link offers a new one', async ({ page }) => {
    await page.goto('/forgot-password');
    await page.getByLabel('Email').fill('nobody@example.com');
    await page.getByRole('button', { name: 'Send reset link' }).click();
    await expect(page.getByRole('status')).toHaveText(
        'If an account uses that email, a reset link is on its way.',
    );

    await page.goto('/reset-password/not-a-token?email=nobody%40example.com');
    await page.getByLabel('New password', { exact: true }).fill('long-enough-password');
    await page.getByLabel('Confirm new password').fill('long-enough-password');
    await page.getByRole('button', { name: 'Save new password' }).click();
    await expect(page.getByRole('alert')).toContainText('This reset link is invalid or has expired.');
    await expect(page.getByRole('alert').getByRole('link', { name: 'Get a new link' })).toBeVisible();
});
