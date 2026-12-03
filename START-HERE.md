# Round 2 correction update — read first

This package is based on VARTHA_Updated_Admin_Business_OTP.zip and retains its existing features.
- Stop all three running terminals before switching folders. Extract to a NEW folder; use this new folder for each command below. Keep your existing database.
- Back up the database and old uploads (including media you added after the last ZIP). Copy your old backend `.env` and the added uploads into the new project. Keep your existing DB name, and copy your frontend `.env.local` files if you customized the LAN address.
- Run `npm run db:migrate` in the backend. New migration `20261127000005-enquiry-submitter.js` adds a nullable submitter ID to supplier enquiries. Do NOT re-seed.
- Test the homepage at 375 × 667: Top Picks has a gradient card, swipe, indicator buttons, automatic advance and pause. Scroll to additional news; images should appear above text in full width. Repeat in English/Tamil and light/dark themes.
- Supplier Enquiries is public. Logged-in normal users can submit a requirement, then check My enquiries. Business users need an approved business profile for submission. The administrator can review and publish submissions in Moderation > Enquiries. Guests can browse and must sign in to submit.
- Open admin at port 3001. Sidebar is initially closed; toggle from top bar or close from inside the sidebar. On desktop the dashboard expands/contracts; on mobile it overlays and closes when navigating. Theme is saved locally.
- Browser verification covered representative markup with the project's actual CSS at 375px and 1440px (not a running React application). Static JavaScript/JSX/CSS syntax was checked. Full dependency builds and MySQL/authentication integration require testing in your environment.

# VARTHA — updated development project (27 November 2026)

## Before starting (important)

This is an upgrade of VARTHA_Homepage_Fixed(2).zip, not a replacement database. Back up your existing MySQL database and `b2b-media-backend/public/uploads` before changing anything. Extract into a new folder. Copy your old backend `.env` into the new backend folder (the original secret file is not bundled). Compare it with `.env.example`; keep your original database name and credentials. Copy any newly uploaded media from your old backend uploads folder without overwriting newer files. Do not copy old node_modules, or overwrite the new source code.

## Start backend (Terminal 1)

```powershell
cd b2b-media-backend
npm ci
npm run db:migrate
npm run dev
```

Use `npm install` if npm ci cannot install the lockfile on your environment. On an existing database, do **not** run db:create, db:seed, or undo migrations. The previous four migrations add normal user roles and OTP fields, review reasons, bilingual story fields and publication timestamps. For a NEW empty development database only, configure `.env` first and run `npm run db:create`, `npm run db:migrate`, and `npm run db:seed` (the original editorial seeder requires a local/test/dev database name). Set a unique seed administrator password before seeding. Existing administrator accounts retain their passwords.

## Start website (Terminal 2)

```powershell
cd b2b-media-user
npm ci
npm start
```

Open http://localhost:3000. The supplied `.env.local` uses port 3000 and API `http://localhost:5000/api`.

## Start admin (Terminal 3)

```powershell
cd b2b-admin-panel
npm ci
npm start
```

Open http://localhost:3001 and sign in with your existing SUPER_ADMIN account. Business accounts now use the public website dashboard; they do not sign into the separate admin application.

## Email OTP

In backend `.env`, use `OTP_EXPIRES_MIN=5` and set SMTP_HOST, SMTP_PORT, SMTP_SECURE, SMTP_USER, SMTP_PASS, SMTP_FROM for your email provider. Restart the backend. Without SMTP, the development mail service uses a console fallback (ensure NODE_ENV=development); check the backend terminal for the OTP. It is not a real email. Production rejects missing SMTP settings. Never share your SMTP credentials or OTPs. OTP resend waits 60 seconds, with 5 wrong attempts per issued code; reset uses a separate code. A local per-IP request throttle is included; use shared rate limiting in a production multi-instance deployment.

## Test the approved workflow

1. Open the website in an incognito browser. Read a news article without logging in. Click Share; check WhatsApp, LinkedIn, Facebook, X, Telegram, email, copy link and native sharing where available. Check the English byline/source card in both languages. Unverified source links are not presented as independently fact-checked.
2. Register a Normal Account, verify the email, log in with Normal Login, bookmark an article and check Account. Normal users cannot submit business news articles. They can submit supplier enquiries for admin review.
3. Register a different email as Business Account, verify it, and create a business profile. Business approval uses the existing profile status (PENDING until an administrator approves). This avoids a second inconsistent approval field. While pending, the business dashboard is locked for article submission.
4. As administrator open Moderation > Businesses. Review the company information; approve the profile or reject with a reason. The same business owner can refresh status on the dashboard. Editing a business profile returns it to review (existing policy).
5. As an approved business, create a Story with English content and optional Tamil title/body, source name/link, and an image. Preview, save draft, or submit for review. Submitted content is PENDING and not listed publicly. Use Moderation > Stories as administrator to approve or reject with a reason. After approval it appears publicly. Edits by a business go through review again; the previous published copy is temporarily removed from public listing during review (existing workflow). Other content categories retain their original fields and translation system.
6. Test forgot password with a separate email OTP, and check rejection reason and approval email delivery if SMTP is set. Review the new newsletter subscriber list and media inventory in the admin sidebar. Media replacement/deletion happens through each content editor to avoid breaking article references.
7. Open mobile developer tools at 375px and 430px. Check swipeable Top Picks, mobile article images, active navigation, English footer, light/dark mode, and skeleton loading. Check tablet and desktop too.

## Local network demo (HR or mobile)

Change the API and files origin in both frontend `.env.local` files from localhost to your laptop's current LAN IPv4 address (for example, http://YOUR-LAN-IP:5000/api and http://YOUR-LAN-IP:5000). Include the actual frontend origins (ports 3000 and 3001) in backend CORS_ORIGIN. Restart all three apps. Use http://YOUR-LAN-IP:3000 from devices on the same permitted network. Ensure your firewall allows local connections; do not expose MySQL publicly. Local article links work only on devices that can reach the laptop.

## Later production deployment (not completed)

Configure the real domain, HTTPS, secure JWT/DB/SMTP secrets, restrictive CORS, database backups and durable media storage. For crawler-readable social link previews, an optional backend public-site route is included: build the user website with the production API URL, then set `PUBLIC_SITE_BUILD_DIR` to the user build directory and `PUBLIC_SITE_URL` to the HTTPS public origin. Host it through Node/Nginx with the same public URL and forward article paths to Node; this returns server-rendered Open Graph tags for published articles only. If serving only a static SPA from another hosting provider, its JavaScript meta tags alone may not be picked up by social crawlers. Test real share previews after hosting.

Production hardening still needed: review upload access (original uploads are served publicly even for unpublished content if their URLs are known), add content scanning/file signature checks, audit authentication/concurrent OTP handling and production rate limiting, confirm real news sources and media licensing, and verify database and email integrations. No actual production domain or SMTP service has been purchased or configured.

## Validation performed

- Both frontend React production builds completed; the public website has ESLint warnings, primarily unused variables and pre-existing hook warnings. Admin compiled successfully.
- Backend JavaScript syntax checked. No live MySQL or real SMTP connection was available for end-to-end testing in this environment. No claim of full browser/device or production verification is made.
- Existing media and editorial fixture data retained. No fresh news research performed; previous editorial/source records were not independently re-verified.
