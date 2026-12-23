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
- 2026-12-22: New look on every public page, matching the reference: green theme, new header and footer, large opening card with figures, quote carousel, news with photos, admission progress in circles, and sign-in on its own band.
- 2026-12-22: Schools can add photos for the About page, Contact page, questions and news, a footer text, six short highlights, years open, and a star rating per quote. Empty ones are hidden.
- 2026-12-22: The default brand colour is green instead of blue. A colour a school has chosen stays.
- 2026-12-22: Staff can sign in, see the applications for their branches, open one, and accept or decline it. Each decision is kept with the person and the time, and can be changed. Families are not told automatically.
- 2026-12-22: `php artisan user:access` sets what an account may do and in which branches. New accounts can open nothing.
- 2026-12-22: `FIRST_STAFF_EMAIL` and `FIRST_STAFF_PASSWORD` make the first staff account on a site without any.
- 2026-12-23: Staff with the new "Manage staff" permission can add a colleague, choose their branches and what they can do, change or remove access, and make a one-time password link to send them. Nobody can hand out more than they have or change their own access.
- 2026-12-23: The portal has a menu for people who can open more than one screen.
- 2026-12-23: The first staff account can also manage staff. It is made while nobody can, not only while the site has no accounts.
- 2026-12-23: Staff can turn an accepted application into a student record, see the students of their branches by branch and class, and open one. Two new permissions decide who may see students and who may create records. Staff who could do everything before have both.
- 2026-12-23: The decision on an application can no longer change once it has a student record.
- 2026-12-23: The privacy page says that the school keeps a student record once a place is accepted.
