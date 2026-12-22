import AxeBuilder from '@axe-core/playwright';
import { expect, type Page } from '@playwright/test';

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

/** The open page never scrolls sideways. With SCREENSHOTS set, it is also pictured at every size. */
export async function expectToFitEveryViewport(page: Page, name: string) {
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
}

export async function expectToBeAccessible(page: Page) {
    const { violations } = await new AxeBuilder({ page }).analyze();
    expect(violations.map(({ id, nodes }) => `${id}: ${nodes[0]?.html}`)).toEqual([]);
}
