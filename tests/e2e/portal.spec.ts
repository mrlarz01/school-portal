import { expect, test, type Page } from '@playwright/test';
import { expectToBeAccessible, expectToFitEveryViewport } from './checks';
import { signInAsStaff } from './staff';

/** A family applies on the public site. Returns the reference it is given. */
async function apply(page: Page, student: string): Promise<string> {
    const next = () => page.getByRole('button', { name: 'Next' }).click();

    await page.goto('/admission');
    await page.getByLabel("Student's full name").fill(student);
    await page.getByLabel('Date of birth').fill('2020-03-14');
    await page.getByLabel('Gender').selectOption('female');
    await next();
    await page.getByLabel('Home address').fill('1 Example Road');
    await next();
    await page.getByLabel("Guardian's full name").fill('Grace Example');
    await page.getByLabel("Guardian's email").fill('grace@example.com');
    await page.getByLabel("Guardian's phone number").fill('0803 123 4567');
    await next();
    await page.getByLabel('Branch').selectOption('Lakeside Branch');
    await page.getByLabel('Class', { exact: true }).selectOption('Grade 2');
    await page.getByRole('button', { name: 'Send application' }).click();
    await expect(page).toHaveURL('/admission/received');

    const reference = (await page.getByRole('main').textContent())?.match(/ADM-[A-Z0-9]{8}/)?.[0];
    if (!reference) throw new Error('No reference on the confirmation page');

    return reference;
}

test('an application reaches staff, who accept it, change their mind and sign out', async ({
    page,
    browser,
}) => {
    const student = `ZZ-TEST ${Date.now()}`;
    const family = await browser.newPage();
    const reference = await apply(family, student);
    await family.close();

    await signInAsStaff(page, 'Office Example', ['Lakeside Branch']);
    await page.getByRole('link', { name: student }).click();
    await expect(page).toHaveURL(`/app/admissions/${reference}`);
    await expect(page.getByRole('heading', { level: 1 })).toHaveText(student);
    await expect(page.getByRole('main')).toContainText('14 Mar 2020');
    await expect(page.getByRole('link', { name: '+2348031234567' })).toHaveAttribute(
        'href',
        'tel:+2348031234567',
    );

    // Phone, email, two numbers and a school for the student, one number for the guardian.
    await expect(page.getByText('Not given')).toHaveCount(6);

    // Keyboard only: the answer takes the focus, because the pressed button is gone.
    await page.getByRole('button', { name: 'Accept' }).press('Enter');
    await expect(page.getByRole('status')).toHaveText(
        'Marked as accepted. The family has not been told: contact them yourself.',
    );
    await expect(page.getByRole('status').locator('xpath=../..')).toBeFocused();
    await expect(page.getByRole('listitem').first()).toContainText('Accepted by Office Example');
    await expectToBeAccessible(page);

    await page.getByRole('button', { name: 'Back to pending' }).click();
    await expect(page.getByRole('listitem').first()).toContainText('Pending by Office Example');
    await page.getByRole('button', { name: 'Decline' }).click();
    await expect(page.getByRole('listitem').first()).toContainText('Declined by Office Example');

    await page.getByRole('link', { name: 'Applications' }).click();
    await expect(page.getByRole('link', { name: student })).toHaveCount(0);
    await page.getByRole('link', { name: /^Declined/ }).click();
    await expect(page.getByRole('link', { name: student })).toBeVisible();

    // On a shared computer, Back must not bring a child's record up again.
    await page.getByRole('button', { name: 'Sign out' }).click();
    await expect(page).toHaveURL('/login');
    await page.goBack();
    await expect(page).toHaveURL('/login');
    await expect(page.getByText(student)).toHaveCount(0);
});

test('two people deciding at once: the second is told, and nothing is overwritten', async ({
    page,
    browser,
}) => {
    const student = `ZZ-TEST ${Date.now()} B`;
    const family = await browser.newPage();
    const reference = await apply(family, student);
    await family.close();

    const colleague = await browser.newPage();
    await Promise.all([
        signInAsStaff(page, 'First Example', ['Lakeside Branch']),
        signInAsStaff(colleague, 'Second Example', ['Lakeside Branch']),
    ]);
    await Promise.all([page, colleague].map((each) => each.goto(`/app/admissions/${reference}`)));

    await colleague.getByRole('button', { name: 'Decline' }).click();
    await expect(colleague.getByRole('status')).toContainText('Marked as declined.');

    await page.getByRole('button', { name: 'Accept' }).click();
    await expect(page.getByRole('alert')).toHaveText(
        'A colleague has just marked this application as declined. Check it, then decide again.',
    );
    await expect(page.getByRole('listitem').first()).toContainText('Declined by Second Example');
    await colleague.close();
});

test('applications: the list and one application are accessible, and fit every viewport', async ({
    page,
}) => {
    const problems: string[] = [];
    page.on('pageerror', (error) => problems.push(error.message));
    page.on('console', (message) => {
        if (message.type() === 'error') problems.push(message.text());
    });

    await signInAsStaff(page, 'Reader Example', ['Main Branch', 'Lakeside Branch'], ['admissions.view']);
    await page.goto('/app/admissions?status=all');
    await expectToFitEveryViewport(page, 'applications');
    await expectToBeAccessible(page);

    // Chosen by branch, then opened by someone who may only read.
    await page.getByLabel('Branch').selectOption('Main Branch');
    await expect(page).toHaveURL(/branch=\d+/);
    await page.goto('/app/admissions?status=all&page=999');
    await expect(page.getByText('No one has applied yet.')).toHaveCount(0);
    await page.goto('/app/admissions?status=all');
    await page.getByRole('row').nth(1).getByRole('link').click();
    await expect(page.getByRole('heading', { name: 'Guardian' })).toBeVisible();
    await expect(page.getByRole('heading', { name: 'Decision' })).toHaveCount(0);
    await expectToFitEveryViewport(page, 'application');
    await expectToBeAccessible(page);

    expect(problems).toEqual([]);
});
