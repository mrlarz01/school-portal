import { expect, test } from '@playwright/test';
import { randomBytes } from 'node:crypto';
import { expectToBeAccessible, expectToFitEveryViewport } from './checks';
import { newEmail, signInAsStaff } from './staff';

const everything = ['admissions.view', 'admissions.decide', 'staff.manage'];

test('a manager adds a colleague, who chooses a password, works, and loses access', async ({
    page,
    browser,
}) => {
    const email = newEmail();
    const password = randomBytes(12).toString('hex');
    await page.context().grantPermissions(['clipboard-read', 'clipboard-write']);
    await signInAsStaff(page, 'Manager Example', ['Main Branch', 'Lakeside Branch'], everything);

    await page.getByRole('link', { name: 'Staff' }).click();
    await page.getByRole('link', { name: 'Add a person' }).click();

    // Nothing filled in: each question says what is missing.
    await page.getByRole('button', { name: 'Add person' }).click();
    await expect(page.getByText('Enter their full name.')).toBeVisible();
    await expect(page.getByText('Choose at least one thing they can do.')).toBeVisible();
    await expect(page.getByText('Choose at least one branch.')).toBeVisible();
    await expectToBeAccessible(page);

    await page.getByLabel('Full name').fill('Colleague Example');
    await page.getByLabel('Email').fill(email);
    await page.getByLabel('Accept or decline applications').check();
    await page.getByLabel('Lakeside Branch').check();
    await page.getByRole('button', { name: 'Add person' }).press('Enter');

    await expect(page.getByRole('heading', { level: 1 })).toHaveText('Colleague Example');
    await expect(page.getByText('Colleague Example has been added. Send them the link below.')).toBeVisible();
    await expect(page.getByLabel('See applications')).toBeChecked();
    await expect(page.getByLabel('Main Branch')).not.toBeChecked();
    await page.getByRole('button', { name: 'Copy link' }).click();
    await expect(page.getByRole('button', { name: 'Copied' })).toBeVisible();
    const link = await page.evaluate(() => navigator.clipboard.readText());
    expect(link).toBe(await page.getByLabel('Link', { exact: true }).inputValue());
    await expectToFitEveryViewport(page, 'person-with-link');
    await expectToBeAccessible(page);

    // Shown once: neither a reload nor Back brings the link up again.
    await page.getByRole('link', { name: 'Applications' }).click();
    await expect(page).toHaveURL('/app/admissions');
    await page.goBack();
    await expect(page.getByRole('heading', { level: 1 })).toHaveText('Colleague Example');
    await expect(page.getByLabel('Link', { exact: true })).toHaveCount(0);

    const theirs = await browser.newContext();
    const colleague = await theirs.newPage();
    const { pathname, search } = new URL(link);
    await colleague.goto(pathname + search);
    await colleague.getByLabel('New password', { exact: true }).fill(password);
    await colleague.getByLabel('Confirm new password').fill(password);
    await colleague.getByRole('button', { name: 'Save new password' }).click();
    await colleague.getByLabel('Email or phone number').fill(email);
    await colleague.getByLabel('Password', { exact: true }).fill(password);
    await colleague.getByRole('button', { name: 'Sign in' }).click();
    await expect(colleague).toHaveURL('/app/admissions');
    // One screen, so no menu; and no way round it.
    await expect(colleague.getByRole('navigation', { name: 'Portal' })).toHaveCount(0);
    expect((await colleague.goto('/app/staff'))?.status()).toBe(403);

    const olderTab = await page.context().newPage();
    await olderTab.goto(page.url());
    await expect(olderTab.getByLabel('See applications')).toBeChecked();

    await page.getByRole('button', { name: 'Remove all access' }).click();
    await expect(page.getByRole('status')).toContainText('can no longer open anything');
    await expect(page.getByLabel('See applications')).not.toBeChecked();
    await expect(page.getByRole('button', { name: 'Remove all access' })).toHaveCount(0);
    await expect(page.getByRole('listitem').filter({ hasText: 'by Manager Example' })).toHaveCount(2);
    expect((await colleague.goto('/app/admissions'))?.status()).toBe(403);
    await theirs.close();

    // The older tab does not bring the access back.
    await olderTab.getByRole('button', { name: 'Save access' }).click();
    await expect(olderTab.getByRole('alert')).toContainText('A colleague changed this account');
    await expect(olderTab.getByLabel('See applications')).not.toBeChecked();
});

test('staff: the list and your own page are accessible, and fit every viewport', async ({ page }) => {
    const problems: string[] = [];
    page.on('pageerror', (error) => problems.push(error.message));
    page.on('console', (message) => {
        if (message.type() === 'error') problems.push(message.text());
    });

    await signInAsStaff(page, 'Aaron Example', ['Main Branch'], ['staff.manage']);
    await expectToFitEveryViewport(page, 'staff');
    await expectToBeAccessible(page);

    await page.goto('/app/staff/new');
    await expect(page.getByLabel('Main Branch')).toBeChecked();
    await expect(page.getByLabel('See applications')).toHaveCount(0);
    await expectToFitEveryViewport(page, 'new-person');
    await expectToBeAccessible(page);

    await page.goto('/app/staff');
    await page.getByRole('row').filter({ hasText: '(you)' }).getByRole('link').click();
    await expect(page.getByText('Nobody can change their own access.')).toBeVisible();
    await expect(page.getByRole('button', { name: 'Save access' })).toHaveCount(0);
    await expectToFitEveryViewport(page, 'yourself');
    await expectToBeAccessible(page);

    expect(problems).toEqual([]);
});
