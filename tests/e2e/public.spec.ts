import { expect, test, type Page } from '@playwright/test';

test.describe('without JavaScript', () => {
    test.use({ javaScriptEnabled: false });

    for (const [path, title, text] of [
        ['/', 'Example School', 'A clear start for every child.'],
        ['/about', 'About · Example School', 'Reading first'],
        ['/contact', 'Contact · Example School', 'office@example.com'],
        ['/admission', 'Admission · Example School', 'About the student'],
        ['/privacy-policy', 'Privacy policy · Example School', 'Last revised'],
        ['/terms-and-conditions', 'Terms and conditions · Example School', 'Last revised'],
    ] as const) {
        test(`${path} arrives complete, with its metadata`, async ({ page }) => {
            await page.goto(path);

            await expect(page.getByRole('main')).toContainText(text);
            await expect(page).toHaveTitle(title);
            await expect(page.locator('meta[name=description]')).toHaveCount(1);
            await expect(page.locator('meta[name=description]')).toHaveAttribute('content', /.{20,}/);
            await expect(page.locator('link[rel=canonical]')).toHaveAttribute(
                'href',
                new RegExp(`^http://127\\.0\\.0\\.1:8123${path}$`),
            );
        });
    }
});

test.describe('forms without JavaScript', () => {
    test.use({ javaScriptEnabled: false });

    for (const path of ['/contact', '/admission']) {
        test(`${path} cannot be sent, so no answer ends up in the address`, async ({ page }) => {
            await page.goto(path);
            for (const button of await page.locator('form button').all()) await expect(button).toBeDisabled();
            // Playwright's text search skips <noscript>, so it is found by its tag.
            await expect(page.locator('form noscript p')).toContainText('needs JavaScript');
        });
    }
});

test.describe('forms on a slow connection', () => {
    for (const [path, label] of [
        ['/contact', 'Your name'],
        ['/admission', "Student's full name"],
    ] as const) {
        test(`${path} takes no answer before it can keep it`, async ({ page }) => {
            let release = () => {};
            const held = new Promise<void>((resolve) => (release = resolve));
            await page.route('**/build/assets/*.js', async (route) => {
                await held;
                await route.continue();
            });
            await page.goto(path, { waitUntil: 'commit' });
            await expect(page.getByLabel(label)).toBeDisabled();

            release();
            await page.getByLabel(label).fill('Ada Example');
            await expect(page.locator('form button[type=submit]').first()).toBeEnabled();
            await expect(page.getByLabel(label)).toHaveValue('Ada Example');
        });
    }
});

for (const [path, count] of [
    ['/', 5],
    ['/about', 7],
    ['/contact', 2],
] as const) {
    test(`${path} shows its images and names their maker`, async ({ page }) => {
        await page.goto(path);
        const images = page.getByRole('main').locator('img');

        await expect(images).toHaveCount(count);
        for (const image of await images.all()) {
            await expect
                .poll(() => image.evaluate((element: HTMLImageElement) => element.naturalWidth))
                .toBeGreaterThan(1000);
        }
        await expect(images.first()).toHaveAttribute('alt', /.{5,}/);
        await expect(page.getByRole('link', { name: 'Magnific' })).toHaveAttribute(
            'href',
            'https://www.magnific.com',
        );
    });
}

test('header: floats over the page once it is scrolled, and the arrow in the footer goes back up', async ({
    page,
}) => {
    await page.goto('/');
    const bar = page.getByRole('navigation', { name: 'Main' });
    await page.getByRole('contentinfo').scrollIntoViewIfNeeded();
    await expect(bar).toBeInViewport();
    await expect.poll(async () => (await bar.boundingBox())?.y).toBeLessThan(60);

    await page.getByRole('button', { name: 'Back to top' }).click();
    await expect(page.getByRole('heading', { level: 1 })).toBeInViewport();
});

test('landing page: the quote changes with the arrows', async ({ page }) => {
    await page.goto('/#testimonials');
    await expect(page.getByText('My son used to hide his homework.')).toBeVisible();
    await page.getByRole('button', { name: 'Next quote' }).click();
    await expect(page.getByText('His teacher called in the second week')).toBeVisible();
    await expect(page.getByText('My son used to hide his homework.')).toBeHidden();
});

test('menu on a phone: a link opens the page and closes the menu', async ({ page }) => {
    await page.setViewportSize({ width: 390, height: 844 });
    await page.goto('/');
    await page.getByRole('button', { name: 'Menu' }).click();
    await page.getByRole('dialog').getByRole('link', { name: 'Facilities' }).click();

    await expect(page.getByRole('dialog')).toBeHidden();
    await expect(page).toHaveURL(/#facilities$/);
    await expect(page.getByRole('heading', { name: 'Facilities', level: 2 })).toBeInViewport();

    await page.getByRole('button', { name: 'Menu' }).click();
    await page.getByRole('dialog').getByRole('link', { name: 'Contact' }).click();

    await expect(page.getByRole('heading', { level: 1 })).toHaveText('Talk to the office');
    await expect(page.getByRole('dialog')).toBeHidden();
});

test('landing page: news opens, and one question is open at a time', async ({ page }) => {
    await page.goto('/');
    await page.getByText('Read more about Open day').click();
    await expect(page.getByText('There is no need to book.')).toBeVisible();

    const questions = page.locator('details[name=faq]');
    await expect(questions.nth(0)).toHaveAttribute('open');
    await questions.nth(1).locator('summary').click();
    await expect(questions.nth(1)).toHaveAttribute('open');
    await expect(questions.nth(0)).not.toHaveAttribute('open');
});

test('enquiry: checks the fields, then prepares a message without sending it', async ({ page }) => {
    // Caught here, so no test ever opens WhatsApp.
    await page.addInitScript(() => {
        window.open = (url) => {
            document.documentElement.dataset.opened = String(url);
            return null;
        };
    });
    await page.goto('/contact');
    await expect(page.locator('[aria-invalid]')).toHaveCount(0);

    const send = page.getByRole('button', { name: 'Send on WhatsApp' });
    await send.click();
    await expect(page.getByText('Enter your name.')).toBeVisible();
    await expect(page.getByLabel('Your name')).toBeFocused();
    await expect(page.locator('html')).not.toHaveAttribute('data-opened');

    await page.getByLabel('Your name').fill('Ada & Example');
    await page.getByLabel('Phone number').fill('0803 123 4567');
    await send.click();
    await expect(page.locator('html')).toHaveAttribute(
        'data-opened',
        'https://wa.me/447700900123?text=Name%3A%20Ada%20%26%20Example%0APhone%3A%200803%20123%204567',
    );
});

test.describe('admission', () => {
    const next = (page: Page) => page.getByRole('button', { name: 'Next' }).click();

    async function fillUpToClass(page: Page, phone: string) {
        await page.getByLabel("Student's full name").fill('Ada Example');
        await page.getByLabel('Date of birth').fill('2020-03-14');
        await page.getByLabel('Gender').selectOption('female');
        await next(page);
        await page.getByLabel('Home address').fill('1 Example Road');
        await next(page);
        await page.getByLabel("Guardian's full name").fill('Grace Example');
        await page.getByLabel("Guardian's email").fill('grace@example.com');
        await page.getByLabel("Guardian's phone number").fill(phone);
        await next(page);
    }

    test('a complete application is saved and gets a reference', async ({ page }) => {
        await page.goto('/admission');
        await fillUpToClass(page, '0803 123 4567');

        const classes = page.getByLabel('Class', { exact: true });
        await expect(classes).toBeDisabled();
        await page.getByLabel('Branch').selectOption('Main Branch');
        await classes.selectOption('Grade 5');

        // Lakeside has no Grade 5, so the choice must not survive the switch.
        await page.getByLabel('Branch').selectOption('Lakeside Branch');
        await expect(classes).toHaveValue('');
        await classes.selectOption('Grade 1');

        await page.getByRole('button', { name: 'Send application' }).click();
        await expect(page.getByRole('heading', { level: 1 })).toHaveText('Application received');
        await expect(page.getByText(/^ADM-[A-Z0-9]{8}$/)).toBeVisible();
    });

    test('Back after sending starts a new application, for a brother or sister', async ({ page }) => {
        async function send() {
            await fillUpToClass(page, '0803 123 4567');
            await page.getByLabel('Branch').selectOption('Main Branch');
            await page.getByLabel('Class', { exact: true }).selectOption('Grade 1');
            await page.getByRole('button', { name: 'Send application' }).click();
            return page.getByText(/^ADM-[A-Z0-9]{8}$/).textContent();
        }

        await page.goto('/admission');
        const first = await send();
        await page.goBack();
        expect(await send()).not.toBe(first);
    });

    test('a step with a problem does not let the visitor pass', async ({ page }) => {
        await page.goto('/admission');
        await expect(page.locator('[aria-invalid]')).toHaveCount(0);
        await next(page);

        await expect(page.getByText("Enter the student's full name.")).toBeVisible();
        await expect(page.getByLabel("Student's full name")).toBeFocused();
        await expect(page.getByRole('heading', { name: 'About the student' })).toBeVisible();
    });

    test('on a phone, the heading of the next step is not hidden by the fixed header', async ({ page }) => {
        await page.setViewportSize({ width: 390, height: 844 });
        await page.goto('/admission');
        await fillUpToClass(page, '0803 123 4567');

        const heading = page.getByRole('heading', { name: 'Branch and class' });
        await expect(heading).toBeFocused();
        const covered = await heading.evaluate((element) => {
            const { left, top } = element.getBoundingClientRect();
            return !element.contains(document.elementFromPoint(left + 5, top + 5));
        });
        expect(covered).toBe(false);
    });

    test('Back keeps the answers', async ({ page }) => {
        await page.goto('/admission');
        await fillUpToClass(page, '0803 123 4567');
        await page.getByRole('button', { name: 'Back', exact: true }).click();
        await expect(page.getByLabel("Guardian's full name")).toHaveValue('Grace Example');
    });

    test('a problem only the server finds opens the step it belongs to', async ({ page }) => {
        await page.goto('/admission');
        await fillUpToClass(page, '0000000');
        await page.getByLabel('Branch').selectOption('Main Branch');
        await page.getByLabel('Class', { exact: true }).selectOption('Grade 1');
        await page.getByRole('button', { name: 'Send application' }).click();

        await expect(page.getByText('Enter a complete phone number.')).toBeVisible();
        await expect(page.getByLabel("Guardian's phone number")).toBeFocused();
        await expect(page.getByLabel("Guardian's full name")).toHaveValue('Grace Example');
    });
});
