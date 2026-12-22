import AxeBuilder from '@axe-core/playwright';
import { expect, test } from '@playwright/test';

const viewports = [
    [360, 800],
    [390, 844],
    [430, 932],
    [768, 1024],
    [1024, 768],
    [1280, 800],
    [1440, 900],
    [1920, 1080],
] as const;

const pages = [
    ['home', '/', 'A clear start for every child.'],
    ['about', '/about', 'About Example School'],
    ['contact', '/contact', 'Talk to the office'],
    ['admission', '/admission', 'Apply for a place'],
    ['privacy', '/privacy-policy', 'Privacy policy'],
    ['terms', '/terms-and-conditions', 'Terms and conditions'],
    ['login', '/login', 'Welcome back'],
    ['forgot-password', '/forgot-password', 'Reset your password'],
    ['reset-password', '/reset-password/example?email=ada%40example.com', 'Set a new password'],
    ['not-found', '/no-such-page', 'Page not found'],
    ['components', '/_components', 'Components'],
] as const;

for (const [name, path, heading] of pages) {
    test(`${name}: accessible, and fits every viewport`, async ({ page }) => {
        const problems: string[] = [];
        page.on('pageerror', (error) => problems.push(error.message));
        page.on('console', (message) => {
            // The browser itself logs the 404 status of the not-found page.
            if (message.type() === 'error' && name !== 'not-found') problems.push(message.text());
        });

        await page.goto(path);
        await expect(page.getByRole('heading', { level: 1 })).toHaveText(heading);

        for (const [width, height] of viewports) {
            await page.setViewportSize({ width, height });
            const overflow = await page.evaluate(
                () => document.documentElement.scrollWidth - document.documentElement.clientWidth,
            );
            expect(overflow, `sideways scroll at ${width}px`).toBe(0);

            if (process.env.SCREENSHOTS) {
                await page.screenshot({
                    path: `${process.env.SCREENSHOTS}/${name}-${width}.png`,
                    fullPage: true,
                });
            }
        }

        const { violations } = await new AxeBuilder({ page }).analyze();
        expect(violations.map(({ id, nodes }) => `${id}: ${nodes[0]?.html}`)).toEqual([]);
        expect(problems).toEqual([]);
    });
}

test('drawer: Escape closes it and focus returns to the button', async ({ page }) => {
    await page.goto('/_components');
    const trigger = page.getByRole('button', { name: 'Open menu' });
    await trigger.press('Enter');

    const drawer = page.getByRole('dialog', { name: 'Menu' });
    await expect(drawer).toBeVisible();

    // Tab must never reach the page behind the open drawer.
    for (let i = 0; i < 6; i++) {
        await page.keyboard.press('Tab');
        const escaped = await page.evaluate(
            () => document.activeElement !== document.body && !document.activeElement?.closest('dialog'),
        );
        expect(escaped).toBe(false);
    }

    await page.keyboard.press('Escape');
    await expect(drawer).toBeHidden();
    await expect(trigger).toBeFocused();
});

test('accordion: opening one item closes the other', async ({ page }) => {
    await page.goto('/_components');
    const first = page.locator('details').nth(0);
    const second = page.locator('details').nth(1);

    await first.locator('summary').press('Enter');
    await expect(first).toHaveAttribute('open');
    await second.locator('summary').press('Enter');
    await expect(second).toHaveAttribute('open');
    await expect(first).not.toHaveAttribute('open');
});
