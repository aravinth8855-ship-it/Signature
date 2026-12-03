# VARTHA — corrections, 30 November 2026

Base: the previously delivered VARTHA_Final.zip (28 November). All three applications, assets, migrations and seed files are included; no new dependencies or migrations are required.

1. Generic Editorial / Editorial Team / Tamil equivalent industry badges are omitted before article headlines using a shared category helper. Genuine industry categories remain. Existing author, date, verification and sharing components below articles are unchanged. This also applies to newly fetched content.
2. Admin sidebar closes when any navigation link is clicked at any viewport width (including the active link). Navigation changes also close it. Existing 300ms transitions, initial closed state, manual toggle, Escape and mobile overlay are preserved.
3. Business workspace welcome, profile form, tabs, loading/error controls, approval banners and congratulations text remain English independent of site language. User-authored business names, descriptions and review reasons are preserved in their original language. Entering the workspace no longer automatically overrides the selected site language; explicitly saving the profile language preference still works. Website and Company Story are explicitly optional; whitespace-only values are normalized to blanks. Both JSON and multipart profile submissions support clearing these fields. Nonempty website values must be valid HTTP(S) URLs, maximum 255 characters. Existing nullable database fields and approval logic are retained.

## Local update (existing database)

- Stop all three running applications. Back up the existing project, MySQL data and backend uploads.
- Extract the archive to a separate folder. Copy the changed source files (or replace application source folders) into your existing project. Preserve local `.env` / `.env.local`, `public/uploads`, MySQL data and any local-only changes not included in the previous ZIP.
- No need to seed, reset or migrate the database for these corrections. No new dependencies were added. Install dependencies only if using a fresh folder.
- Start the backend with `npm run dev` and both React apps with `npm start` from their respective folders. Keep the current local network settings.

## Verification performed

- TypeScript parser: 393 JS/JSX/CJS files, no syntax errors.
- PostCSS parser: 94 stylesheets, no syntax errors.
- `node tests/corrections-20261130-smoke.cjs`: passed (dependency-free regression checks; route handlers and middleware dependencies mocked).
- `node tests/subscribers-smoke.cjs`: passed (previous mocked subscriber tests).
- No full React build, real MySQL integration or live browser test was run: project dependencies and the user's database are not available in this environment.

## Browser acceptance checklist

- In both site language modes, open home and story lists and details: Editorial tag absent, real categories and article publication details remain. Check light/dark modes and mobile.
- On desktop and mobile admin, open sidebar and choose Businesses, Users, or the active menu item: sidebar closes smoothly, route works. Test manual open/close and browser back.
- In both language modes, open business dashboard and confirm English labels, welcome, approval banners, content tabs and status. Submit a test profile with Website and Company Story empty; repeat with a logo upload. Confirm admin approval works and the success animation appears. In an existing test profile, clear these fields while uploading an image and check the saved values. Check invalid nonempty URL rejection.
