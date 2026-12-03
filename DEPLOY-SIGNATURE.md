# Signature / அடையாளம் — verification deployment

The English and Malayalam wordmark is Signature; Tamil is அடையாளம். Existing database schema, authentication storage keys, translation provider and browser translation cache are preserved. No database migration is needed for the rename. Existing database-authored bylines may still contain the old name; review them in the admin panel rather than bulk modifying records.

## Temporary review using Cloudflare Quick Tunnels (Windows)
Use only a company-approved demo database and test accounts; these links are public. Keep the laptop and MySQL running. Install `cloudflared` with `winget install --id Cloudflare.cloudflared`. Open separate terminals and run:

1. `cloudflared tunnel --url http://localhost:5000` (backend)
2. `cloudflared tunnel --url http://localhost:3000` (user)
3. Optional, only if admin verification is authorized: `cloudflared tunnel --url http://localhost:3001` (admin).

Copy the actual HTTPS URLs from the terminals. In each frontend `.env.local`, retain its PORT and set `REACT_APP_API_URL=https://BACKEND-TUNNEL.trycloudflare.com/api` and `REACT_APP_FILES_ORIGIN=https://BACKEND-TUNNEL.trycloudflare.com`. Set `REACT_APP_OTP_MOCK=false` for real OTP verification. In backend `.env`, keep database credentials and JWT secret, set `CORS_ORIGIN` to the exact comma-separated frontend tunnel origins plus local origins as needed, `FRONTEND_URL` to the user tunnel, `ADMIN_PANEL_URL` to the admin tunnel if used, and `EMAIL_BRAND_NAME=Signature`. Configure real SMTP for email verification. Restart backend and both frontends. Run `npm install` in each project if dependencies are not installed, then `npm start`. Test the user link from a phone on mobile data: articles, images, language switching, login and deep links. Share only the approved user link. Quick Tunnel URLs change when restarted; update configuration and restart apps again. Stop tunnels when review ends. Do not expose MySQL port 3306. If CRA reports Invalid Host header, use the production build with a static SPA server instead of disabling host checks globally.

## Permanent deployment with GitHub + Netlify
Create a private company GitHub repository. Do not commit actual `.env` files, credentials, or private database dumps/uploads. Deploy backend separately to a Node hosting service with persistent upload storage and a MySQL instance; migrate approved existing data and files. Configure backend environment using `.env.example`, exact CORS origins, HTTPS frontend URLs, SMTP and a strong JWT secret. Start command `npm start` in b2b-media-backend. Do not reseed an existing database indiscriminately.

Create two Netlify sites from the repository: base directories `b2b-media-user` and `b2b-admin-panel`, build command `npm run build`, publish directory `build`. Set `REACT_APP_API_URL` and `REACT_APP_FILES_ORIGIN` to the actual HTTPS backend, and `REACT_APP_OTP_MOCK=false`. The included public/_redirects files support SPA refreshes. Redeploy after changing environment variables. For social crawler previews, the existing optional backend public-site hosting requires separate configuration. Hosting accounts, actual URLs, database migration, SMTP and end-to-end verification remain deployment-time tasks.
