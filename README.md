# Marketing Chains LLC: corporate website

Corporate site for Marketing Chains LLC, built with Astro and served by a small Node.js backend. It shows underwriters, payment gateways, and compliance teams what the company does, that it owns and operates Visifluent, and how it earns revenue.

## Stack

- **Astro 7** renders the pages: plain HTML and CSS, no client-side JavaScript, fonts self-hosted.
- **Node.js** is the backend, through Astro's official `@astrojs/node` adapter in standalone mode. One process, one language, one dependency tree. It server-renders every route, adds security headers (including a strict Content-Security-Policy) in [src/middleware.ts](src/middleware.ts), serves a custom 404, and exposes `GET /api/health` for uptime checks.

Django was the other option. For this site it would add a second runtime and a second set of dependencies without using anything Django is for (ORM, admin, auth), so Node is the better fit.

## Commands

| Command | What it does |
| :-- | :-- |
| `npm install` | Install dependencies |
| `npm run dev` | Dev server at http://localhost:4321 |
| `npm run build` | Production build into `dist/` |
| `npm start` | Run the built server (`node ./dist/server/entry.mjs`) |
| `npm run check` | Type-check the project |
| `npm run page-dates` | Build, then update the day each page last changed its words, which the sitemap gives search engines (`-- --check` only reports). Run it before committing a change to any page's text |

Requires Node.js 22.23.4 or newer.

## Deploying

```sh
npm ci
SITE_URL=https://your-domain.example npm run build
HOST=0.0.0.0 PORT=8080 npm start
```

- `SITE_URL` (build time, optional) switches on canonical and Open Graph URLs.
- `HOST` and `PORT` (run time) choose where the server listens. The default is `localhost` only, so containers and hosting platforms need `HOST=0.0.0.0`.
- Put the server behind a reverse proxy or CDN that terminates TLS (and compresses responses). Point your uptime monitor at `/api/health`.

### Vercel (review copies)

The same code deploys to Vercel: when Vercel builds it (`VERCEL=1`), [astro.config.mjs](astro.config.mjs) switches to `@astrojs/vercel` and the site runs as serverless functions with the same middleware and headers. Deploy with `npx vercel deploy --prod`; the project's main `*.vercel.app` address is public, while the long per-deployment URLs require a Vercel login. Vercel's free Hobby plan is for non-commercial use only, so use it for review copies, not as the live company site.

### Hetzner (production): Docker + Caddy

The site runs as two containers: the Node server, and [Caddy](https://caddyserver.com), which gets and renews the HTTPS certificate automatically and compresses responses. Files: [Dockerfile](Dockerfile), [compose.yaml](compose.yaml), [deploy/Caddyfile](deploy/Caddyfile), [.env.example](.env.example). The site keeps one thing on the server: the leads database, in the `app_data` Docker volume (see "Leads and the admin area"). Back up that and your `.env`.

1. **Domain.** Register one, then (after step 2) point its `A` record (and `AAAA` for IPv6) at the server's IP address.
2. **Create the server** in the Hetzner Cloud Console: Ubuntu 24.04, the smallest shared-vCPU type with at least 2 GB RAM, and add your SSH key. If you use a Cloud Firewall, allow TCP 22 (ideally only from your IP), TCP 80, TCP 443, and UDP 443.
3. **Install Docker** on it: `ssh root@SERVER_IP`, then `curl -fsSL https://get.docker.com | sh`.
4. **Copy the project** from your Mac (the `.env` is never copied):
   ```sh
   rsync -az --delete --exclude node_modules --exclude dist --exclude .astro --exclude .vercel --exclude .git --exclude .env ./ root@SERVER_IP:/opt/marketingchains/
   ```
5. **Configure and start** on the server:
   ```sh
   cd /opt/marketingchains
   cp .env.example .env && nano .env     # set SITE_DOMAIN, RESEND_API_KEY, CONTACT_FROM
   docker compose up -d --build
   docker compose ps                     # both services should be running; "app" healthy
   ```
   The first visit can take a few seconds while the certificate is issued. That needs the DNS record from step 1 to be live and ports 80 and 443 open.
6. **Update later:** repeat the `rsync`, then `docker compose up -d --build`. Logs: `docker compose logs -f app`.

`SITE_DOMAIN` becomes `SITE_URL` at build time, which does three things: canonical links, and telling the server to trust Caddy's HTTPS and visitor-IP headers for that domain only. Without it, real contact-form submissions over HTTPS would be rejected and the consent record would store the proxy's IP. Test with `curl -I https://your-domain` and by sending yourself a message through the form.

### Contact form (email delivery)

The contact form (on the home page and on /contact) posts back to the page it is on and emails each submission to the company mailbox through [Resend](https://resend.com). The email also serves as the consent record: it carries the timestamp, the exact consent wording shown, the IP address, and the browser. Until the variables below are set, the form shows a polite "could not send" message instead of pretending to succeed.

| Variable | Required | Meaning |
| :-- | :-- | :-- |
| `RESEND_API_KEY` | yes | Resend API key with sending access |
| `CONTACT_FROM` | yes | A sender on a domain verified in Resend, e.g. `Marketing Chains LLC <contact@visifluent.com>` |
| `CONTACT_TO` | no | Where submissions go. Defaults to the contact email in `company.ts` |

On the Hetzner server, run `/opt/marketingchains/deploy/set-resend-key.sh`: it asks for the key with hidden input, saves it to `.env`, and restarts the site. On Vercel, add them with `npx vercel env add RESEND_API_KEY production` (it prompts for the value) or in the project settings, then redeploy. For a Node server, set them in the environment before `npm start`. The SMS consent box is optional on purpose: carriers expect that SMS consent is not a condition of contacting you. To make it required, add `required` to the checkbox in `ContactForm.astro`.

### Leads and the admin area

Every contact-form message is saved in the website's own database (SQLite, through Node's built-in driver: [src/lib/db.ts](src/lib/db.ts), [src/lib/leads.ts](src/lib/leads.ts)) and then emailed as before. A message counts as received when either step works, so a mail outage loses nothing. The notification email links to the saved lead.

- **Admin area:** `https://<your-domain>/admin`. It lists the leads, newest first, and you can filter them by status. Each lead shows its message and consent record. You can set its status (new, contacted, closed), keep notes, or delete it permanently, for example when someone asks for their data to be deleted. **Export CSV** downloads the leads for a spreadsheet or CRM.
- **Password, in the browser:** on the server run `/opt/marketingchains/deploy/admin-setup-link.sh`. It prints a one-time link to `/admin/setup`, where you choose the password; only a scrypt hash of it is stored, in the database. The link works once and expires after 30 minutes, and the database keeps only a SHA-256 of its code. Run the script again to reset a forgotten password; the new password ends every earlier sign-in. Until a password is set, `/admin` says so (404).
- **Password, in a terminal (alternative):** `/opt/marketingchains/deploy/set-admin-password.sh` asks for it twice with hidden input (connect with `ssh -t`), stores its hash as `ADMIN_PASSWORD_HASH` in `.env`, and restarts the site. A password in `.env` takes precedence over one chosen in the browser. The user name is `admin` unless `ADMIN_USER` is set. The browser's own sign-in prompt is used (HTTP Basic authentication over HTTPS), so there is no login page and no cookie. After 10 wrong attempts from one address within 15 minutes, that address is blocked until the 15 minutes are up. Locally: `node deploy/hash-password.mjs`, then put the printed line in your environment as `ADMIN_PASSWORD_HASH`.
- **Where the data is:** the `app_data` Docker volume, mounted at `/data` in the app container, so it survives rebuilds and restarts. Locally it is `./data`, which git and Docker ignore.
- **Backups:** the notification emails are a second copy of every lead. For a copy of the database itself, run on the server:
  ```sh
  cd /opt/marketingchains
  docker compose exec -T app node -e "new (require('node:sqlite').DatabaseSync)('/data/site.db').exec(\"VACUUM INTO '/data/backup.db'\")"
  docker compose cp app:/data/backup.db ./leads-backup-$(date +%F).db && docker compose exec -T app rm /data/backup.db
  ```
  Keep the file somewhere safe: it holds personal data. The server's own Hetzner backups (an add-on in the Hetzner Console) would cover the volume too.
- Privacy Policy section 2 and the Hetzner row of section 7 describe this storage; change them with the code.

### Analytics (Google Analytics 4)

Set `GA_MEASUREMENT_ID` (the web data stream's `G-…` ID) in the server's `.env`, then run `docker compose up -d` (the value is read when the server starts, so no rebuild is needed). With it set:

- A cookie banner offers Accept and Reject, in the same style. Nothing is requested from Google and no cookies are set until a visitor clicks Accept. The choice is kept in the browser's local storage for 12 months, and "Cookie settings" in the footer reopens the banner. Withdrawing consent deletes the `_ga` cookies.
- Google signals and advertising storage stay off in the code. In GA itself, keep Google signals off and set data retention to 14 months or less, as the Privacy Policy says.
- The Content Security Policy gets a fresh nonce on every page. Only the banner script (`public/consent.js`) carries it, and `'strict-dynamic'` lets that script add Google's. Google's measurement endpoints are allowed for images and connections.

Unset, the site has no banner and no JavaScript, and keeps the stricter policy. Privacy Policy sections 2, 5, 7, 8, and 9 and the commitment on `/about` describe this behaviour, so change them with the code. The code is in [src/lib/analytics.ts](src/lib/analytics.ts), [src/components/CookieConsent.astro](src/components/CookieConsent.astro), and [public/consent.js](public/consent.js).

### Search engines and AI crawlers

- **robots.txt** lets every crawler read the public pages and keeps all of them out of `/admin` and `/api/`. AI crawlers (search, on-request and training, as each company names them) are listed as welcome under the same rules, and `Content-Signal: search=yes, ai-input=yes, ai-train=yes` states that the pages may be indexed, used in AI answers and used for training, on purpose: the company sells search and AI visibility. Only Bytespider is asked to stay out. Search Console may mark the Content-Signal lines "Syntax not understood"; Google ignores them, and that is harmless. Change the policy in `src/lib/seo-files.ts`.
- **The sitemap** at `/sitemap.xml` (the address in robots.txt and Search Console) is an index of one file per section: `/sitemap-pages.xml` (every top-level page, found automatically), `/sitemap-legal.xml`, and, once they have a published entry, `/sitemap-case-studies.xml` and `/sitemap-blog.xml`. Until then those two answer 404 and the index leaves them out, because their list pages are `noindex`.
- **Dates (`<lastmod>`)** are only given when they are true, because Google stops trusting a sitemap's dates once it finds wrong ones. The legal pages use their "Last updated" date (`legalPagesUpdated` in `company.ts`); posts and case studies use their frontmatter; every other page uses `src/config/page-dates.json`, which `npm run page-dates` keeps by comparing a fingerprint of the words in each page's `<main>`. **After changing any page's text, run `npm run page-dates` and commit the file with the change.** A page missing from the file gets no date.
- **Titles and descriptions** stay within what search results show: titles of 30 to 60 characters, descriptions of 70 to 160 (aim for about 155). Each page sets them where it calls `Base`. A blog post or case study whose headline or summary is too long gets a shorter `seoTitle` and `seoDescription` in its frontmatter, and the build refuses one that would be cut off (`src/lib/search-snippet.ts`).
- **Structured data.** Every page carries one JSON-LD graph, written by `src/layouts/Base.astro` from `src/lib/structured-data.ts`: the company (Organization, with its founder and logo), the website, the page itself (AboutPage, ContactPage, CollectionPage, FAQPage, and so on) and its breadcrumb trail. Pages add their own nodes: the services, with the SEO package and Skool tier prices on the pages that show them; Visifluent; the case studies (Article) and blog posts (BlogPosting). It restates only what the page shows, from `src/config/*`, and like the canonical link it is only written when `SITE_URL` is set. Test a page with Google's Rich Results Test after deploying.
- **Sharing.** Every page names `public/og-image.png` (1200 x 630) as its Open Graph and X/Twitter picture, and the structured data names `public/logo.png`. Both are made by `node scripts/share-images.mjs` (needs Google Chrome); run it again if the home hero's words or the logomark change, and commit the PNGs.

## Where things live

| Path | Purpose |
| :-- | :-- |
| [src/config/company.ts](src/config/company.ts) | Legal name, jurisdiction, registered address, copyright year, optional contact email |
| [src/pages/index.astro](src/pages/index.astro) | The landing page: markup and its styles together |
| [src/pages/services.astro](src/pages/services.astro), [src/pages/platform.astro](src/pages/platform.astro), [src/pages/training.astro](src/pages/training.astro), [src/pages/pricing.astro](src/pages/pricing.astro), [src/pages/about.astro](src/pages/about.astro) | Inner pages. They restate facts and terms from the legal pages, so update them together |
| [src/pages/contact.astro](src/pages/contact.astro) | Contact page: details beside the same form as the home page |
| [src/content/](src/content), [src/content.config.ts](src/content.config.ts) | Blog posts and case studies, one Markdown file each (the blog is still empty). How to add them: [docs/content-guide.md](docs/content-guide.md) |
| [src/pages/blog/](src/pages/blog), [src/pages/case-studies/](src/pages/case-studies) | The lists and the page templates for those entries |
| [src/pages/terms.astro](src/pages/terms.astro), [src/pages/privacy.astro](src/pages/privacy.astro), [src/pages/refund.astro](src/pages/refund.astro) | Legal pages linked from the footer (`/refunds` redirects to `/refund`) |
| [src/lib/db.ts](src/lib/db.ts), [src/lib/leads.ts](src/lib/leads.ts), [src/lib/admin-auth.ts](src/lib/admin-auth.ts), [src/pages/admin/](src/pages/admin) | The leads database and the password-protected admin area |
| [src/lib/contact.ts](src/lib/contact.ts), [src/lib/contact-form.ts](src/lib/contact-form.ts), [src/components/ContactForm.astro](src/components/ContactForm.astro) | The contact form (home page and /contact): validation, spam trap, consent wording, request handling, and email delivery |
| [src/styles/global.css](src/styles/global.css) | Colour tokens, typography, shared components, print styles |
| [src/middleware.ts](src/middleware.ts) | Security headers and CSP |
| [src/lib/analytics.ts](src/lib/analytics.ts), [src/components/CookieConsent.astro](src/components/CookieConsent.astro), [public/consent.js](public/consent.js) | Google Analytics behind the cookie banner (see "Analytics") |
| [src/lib/seo-files.ts](src/lib/seo-files.ts), [src/pages/robots.txt.ts](src/pages/robots.txt.ts), [src/pages/sitemap.xml.ts](src/pages/sitemap.xml.ts), [src/pages/sitemap-[section].xml.ts](src/pages/sitemap-[section].xml.ts) | robots.txt and the sitemap (see "Search engines and AI crawlers") |
| [src/config/page-dates.json](src/config/page-dates.json), [scripts/page-dates.mjs](scripts/page-dates.mjs) | The day each page last changed its words, kept by `npm run page-dates` |
| [src/lib/structured-data.ts](src/lib/structured-data.ts), [src/lib/search-snippet.ts](src/lib/search-snippet.ts), [scripts/share-images.mjs](scripts/share-images.mjs) | Structured data, search titles and descriptions for posts and case studies, and the share picture and logo (see "Search engines and AI crawlers") |

## Before going live

1. **Have a lawyer review `/terms`, `/privacy`, and `/refund`.** They are drafts, not legal advice. They mirror the Terms and Privacy Policy published at visifluent.com (refund window, renewal, notice periods, liability cap, data handling), so **update both places together** when either changes (sections 8 to 11 of `/terms` and `/refund` repeat the same cancellation and refund terms), and change that page's date in `legalPagesUpdated` in `company.ts`. Word-for-word Markdown copies of the three pages, with notes for a redesign, are in `docs/`; update them too. The terms for SEO and website services and for courses are defaults chosen for this site.
2. **Set the contact-form variables** above, send a real test message, and confirm it reaches the mailbox.
3. **Check the contact email** in `company.ts` (`kastriot@marketingchains.com`, on the company's own domain). Make sure that mailbox really receives mail: it is shown publicly and is the default recipient of form notifications.
4. **Set `SITE_URL`** when building for production (Docker does this from `SITE_DOMAIN`).
5. **If you add another script or anything loaded from another company**, update the privacy policy (sections 2, 5, and 7 list exactly what the site loads: Google Analytics, only after Accept) and the CSP in `src/middleware.ts` to match. If you actually send text messages, register the campaign with your SMS provider and keep the consent wording in `src/lib/contact.ts` identical to what you registered.
