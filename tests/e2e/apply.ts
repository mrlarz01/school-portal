import { expect, type Page } from '@playwright/test';

/** A family applies on the public site. Returns the reference it is given. */
export async function apply(page: Page, student: string): Promise<string> {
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
