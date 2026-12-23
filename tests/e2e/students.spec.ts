import { expect, test } from '@playwright/test';
import { apply } from './apply';
import { expectToBeAccessible, expectToFitEveryViewport } from './checks';
import { signInAsStaff } from './staff';

const office = ['admissions.view', 'admissions.decide', 'students.view', 'students.edit'];

test('an accepted application becomes a student record, once, and its decision then stays', async ({
    page,
    browser,
}) => {
    const problems: string[] = [];
    page.on('pageerror', (error) => problems.push(error.message));
    page.on('console', (message) => {
        if (message.type() === 'error') problems.push(message.text());
    });

    const name = `ZZ-TEST ${Date.now()} S`;
    const family = await browser.newPage();
    const reference = await apply(family, name);
    await family.close();

    await signInAsStaff(page, 'Office Example', ['Main Branch', 'Lakeside Branch'], office);
    await page.goto(`/app/admissions/${reference}`);
    const create = page.getByRole('button', { name: 'Create student record' });
    await expect(create).toHaveCount(0);
    await page.getByRole('button', { name: 'Accept' }).click();
    await expect(create).toBeVisible();
    await expectToFitEveryViewport(page, 'application-accepted');
    await expectToBeAccessible(page);

    // Left open while the record is made in the first tab.
    const olderTab = await page.context().newPage();
    await olderTab.goto(page.url());
    await expect(olderTab.getByRole('button', { name: 'Decline' })).toBeVisible();

    await create.press('Enter');
    await expect(page).toHaveURL(/\/app\/students\/STU-[A-Z0-9]{8}$/);
    const profile = page.url();
    await expect(page.getByRole('heading', { level: 1 })).toHaveText(name);
    await expect(page.getByRole('status')).toHaveText(
        'Student record created. The family has not been told: contact them yourself.',
    );
    await expect(page.getByRole('status').locator('xpath=../..')).toBeFocused();
    await expect(page.getByRole('main')).toContainText('14 Mar 2020');
    await expect(page.getByRole('main')).toContainText('Created by Office Example');
    await expect(page.getByRole('link', { name: '+2348031234567' })).toBeVisible();
    await expectToFitEveryViewport(page, 'student');
    await expectToBeAccessible(page);

    // The older tab can neither undo the decision nor make a second record.
    await olderTab.getByRole('button', { name: 'Decline' }).click();
    await expect(olderTab.getByRole('alert')).toHaveText(
        'This application has a student record, so its decision can no longer change.',
    );
    await expect(olderTab.getByRole('alert').locator('xpath=../..')).toBeFocused();
    await expect(olderTab.getByRole('heading', { name: 'Decision' })).toHaveCount(0);
    await olderTab.getByRole('link', { name: /^STU-/ }).click();
    await expect(olderTab).toHaveURL(profile);
    await olderTab.close();

    // Found by branch and class.
    await page.getByRole('link', { name: 'Students' }).first().click();
    await page.getByLabel('Branch').selectOption('Lakeside Branch');
    await expect(page).toHaveURL(/branch=\d+/);
    await page.getByLabel('Class', { exact: true }).selectOption('Grade 2');
    await expect(page).toHaveURL(/branch=\d+&class=Grade%202/);
    await expect(page.getByRole('link', { name })).toBeVisible();
    await expectToFitEveryViewport(page, 'students');
    await expectToBeAccessible(page);
    await page.getByLabel('Class', { exact: true }).selectOption('Nursery');
    await expect(page.getByRole('link', { name })).toHaveCount(0);

    // On a shared computer, Back must not bring a child's record up again.
    await page.goto(profile);
    await page.getByRole('button', { name: 'Sign out' }).click();
    await expect(page).toHaveURL('/login');
    await page.goBack();
    await expect(page).toHaveURL('/login');
    await expect(page.getByText(name)).toHaveCount(0);

    expect(problems).toEqual([]);
});

test('someone who may only see students gets the list and nothing else', async ({ page }) => {
    await signInAsStaff(page, 'Reader Example', ['Main Branch'], ['students.view']);

    // One screen, so no menu; one branch, so no choice of branch.
    await expect(page.getByRole('navigation', { name: 'Portal' })).toHaveCount(0);
    await expect(page.getByLabel('Branch')).toHaveCount(0);
    await page.getByLabel('Class', { exact: true }).selectOption('Grade 5');
    await expect(page.getByText('No students here yet.')).toBeVisible();
    await expect(page.getByText('0 students, by name.')).toBeVisible();
    await expectToBeAccessible(page);

    expect((await page.goto('/app/admissions'))?.status()).toBe(403);
});
