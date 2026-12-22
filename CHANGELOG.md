# Changelog

All notable project changes will be recorded here. Keep entries factual and dated.

## Unreleased
- Documentation pack added.
- 2026-12-22: Public pages of the reference inspected and documented with screenshots. The signed-in portal has not been inspected.
- 2026-12-22: Sign in with an email or phone number, sign out, and reset a forgotten password. Signed-in users see a "portal not available yet" page.
- 2026-12-22: `php artisan user:create` adds an account and prints a link for setting its password.
- 2026-12-22: Landing, About, Contact, Privacy and Terms pages. Their content comes from settings; empty sections are hidden.
- 2026-12-22: Online admission in four steps, without an account. Each application gets a reference. Staff cannot view applications in the app yet.
- 2026-12-22: The contact form prepares a WhatsApp message or email in the visitor's own app.
- 2026-12-22: Page text, titles, sitemap and robots rules for search engines.
- 2026-12-22: Phone numbers without an area code are refused.
- 2026-12-22: A school's name, tagline, contact details and brand colour come from settings. Colours that are hard to read are refused.
- 2026-12-22: The app can run as a container on Vercel. The database is updated when the site starts, and search engines are told not to list the demo.
- 2026-12-22: On a slow connection, the admission and contact forms no longer lose answers typed while the page is loading. Their fields unlock once the page is ready.
- 2026-12-22: The example school has images on the Landing and About pages, with a credit to their maker. The credit goes away when a school uses its own images.
