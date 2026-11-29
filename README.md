# M R S — Remote IT Support, Virtual Assistance & Digital Operations

Official portfolio hub, live website monitor, and service catalog for **M R S**.

## Project Structure

```text
.
├── public/                 Static assets (avatar, logo, robots.txt, sitemap.xml, 404.html)
├── src/
│   ├── components/         Modular UI sections, ad banners, and legal modals
│   ├── context/            Real-time SSE + REST client state provider
│   ├── data/               Catalog, curated site dossiers, sponsors, and banner configs
│   ├── types/              Shared TypeScript interfaces
│   └── index.css           Tailwind CSS configuration and theme variables
├── server/
│   ├── config.ts           Centralized environment variable loader (no hardcoded secrets)
│   ├── validation.ts       Zod input schemas & SSRF-safe external URL checks
│   └── middleware/
│       └── security.ts     Helmet headers, strict CORS, rate limiters, HTTPS redirect, auth & error handling
├── server.ts               Express backend + live website/profile synchronization engine
├── .env.example            Required environment variable names (values left blank)
├── .gitignore              Excludes .env*, node_modules/, build/, logs, and data/inquiries.json
├── render.yaml             Render production web service configuration
└── package.json            Scripts and dependencies
```

## Setup & Local Development

1. Install dependencies:
   ```bash
   npm install
   ```
2. Copy `.env.example` to `.env` for local overrides (never commit `.env`).
3. Run the development server:
   ```bash
   npm run dev
   ```
4. Typecheck and build for production:
   ```bash
   npm run lint
   npm run build
   ```
5. Start the production server:
   ```bash
   npm start
   ```

## Environment Variables

Configure these in `.env` locally or in your host's Environment settings (Render / AI Studio):

- `DEFAULT_APP_PORT` — Server listening port (`3000` default)
- `UPSTREAM_SOURCE_URL` — Upstream ecosystem endpoint (`https://mrxshahin.ai.studio`)
- `DISABLE_HMR` — Disables Vite HMR in proxied environments (`true`)
- `APP_URL` — Canonical deployment URL
- `GRAVATAR_USERNAME` — Public identifier used for profile synchronization
- `GRAVATAR_API_KEY` — Server-only API key (optional, never exposed to browser)
- `ADMIN_API_TOKEN` — Server-only bearer token protecting administrative registry routes (`POST /api/websites`, `DELETE /api/websites/:id`)
- `ALLOWED_ORIGINS` — Optional comma-separated list of additional trusted CORS origins

## Deployment & Security Practices

- Develop and test on a `dev` branch and deploy only from a protected `main` branch.
- Keep all secrets in environment variables on the server; never place keys in `VITE_*` variables or client files.
- Before deploying, verify `bun audit` / `npm audit` shows zero high-severity vulnerabilities.
