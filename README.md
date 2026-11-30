# getmannaful.com

A static site: plain HTML, CSS, and one small script (`site.js`). No build step, no libraries, no cookies, no storage, no analytics, and no network requests. Every page still works if the script doesn't load.

| Page | URL | File |
|---|---|---|
| Home | https://getmannaful.com | `index.html` |
| Privacy policy | https://getmannaful.com/privacy | `privacy/index.html` |
| Support | https://getmannaful.com/support | `support/index.html` |
| Not found | — | `404.html` |

Shared files: `styles.css` (colors match the app's Brand colors, with light and dark mode) and the logo files:
- `logo-mark.png`: the Mannaful emblem on a transparent background. Pages show it as a CSS mask (`.logo`), so it takes the brand color in light and dark mode.
- `logo.svg`: the same emblem as the SVG favicon; it also switches color for dark mode.
- `favicon-64.png`, `apple-touch-icon.png`: icons for older browsers and iPhone home screens.
- `app-icon.png`: the full app icon, used as the link-preview image (`og:image`).

## Homepage interactions (`site.js`)
- Animated phone preview: Safe to Spend counts up, upcoming bills slide in.
- **Safe to Spend calculator:** sliders for balance, bills, giving/savings, and cushion, with a per-day amount and a stacked bar.
- **Debt payoff demo:** snowball/avalanche toggle and an extra-payment slider; shows debt-free date, interest, savings vs. minimums, and a balance chart. Uses the same math as the app.
- Sticky header, scroll-in cards, and FAQ accordions (`<details>`, no script needed).
- All motion turns off for visitors with "Reduce Motion" enabled.

## Preview locally

```sh
cd Website
python3 -m http.server 8000
# open http://localhost:8000
```

## Publish (pick one; all are free)

### Render (current setup)
1. Render dashboard › **New › Static Site** › connect the `Obietek/mannaful-site` repo, branch `main`.
2. Leave **Build Command** empty and set **Publish Directory** to `.` (`render.yaml` already has these settings and a few security headers, so **New › Blueprint** works too).
3. Under **Settings › Custom Domains**, add `getmannaful.com` and `www.getmannaful.com`, then add the DNS records Render shows at your registrar. Render issues the HTTPS certificate.
4. Every push to `main` redeploys the site.

### Cloudflare Pages (recommended if your DNS is at Cloudflare)
1. Cloudflare dashboard › **Workers & Pages › Create › Pages › Upload assets**. Name the project `getmannaful` and drag in the **contents** of `Website/`.
2. Open the project › **Custom domains** › add `getmannaful.com` and `www.getmannaful.com`. Cloudflare creates the DNS records and HTTPS certificate.
3. To update the site later, upload a new version from the same screen, or connect the Git repo and set the build output directory to `Website`.

### GitHub Pages
1. Push this repo to GitHub. In **Settings › Pages**, deploy from a branch. Pages only serves the repo root or `/docs`, so copy `Website/` to `/docs` or publish it from its own repo.
2. `CNAME` already contains `getmannaful.com`.
3. At your domain registrar, add four `A` records for `@` (185.199.108.153, 185.199.109.153, 185.199.110.153, 185.199.111.153) and a `CNAME` for `www` pointing to `<your-username>.github.io`. Then turn on **Enforce HTTPS**.

### Netlify
Drag the `Website` folder onto https://app.netlify.com/drop, then add `getmannaful.com` under **Domain management**.

`/privacy` and `/support` work without a trailing slash on all three hosts, which redirect to the folder.

## Before you publish
- [ ] **Email:** create `support@getmannaful.com`. Cloudflare Email Routing (free) can forward it to your personal inbox. The privacy policy and support page both use this address.
- [ ] **Legal name:** the site says "Obietek Studios". If you publish under your own name or a different company name, update it in all four HTML files, and make sure it matches the seller name in App Store Connect.
- [ ] **App Store link:** when the app is live, replace the "Coming soon to the App Store" badge in `index.html` with a link to the App Store listing.
- [ ] **App Store Connect:** Privacy Policy URL `https://getmannaful.com/privacy`, Support URL `https://getmannaful.com/support`.

## Keep the policy accurate
The privacy policy describes what the app does today: iCloud-only storage, no analytics, and optional Plaid and AI features that use the server. If that changes, update `privacy/index.html` and its effective date, along with the App Store privacy labels.

The bank sync server will live at a subdomain such as `sync.getmannaful.com` (see `BankSyncServer/RENDER_SETUP.md`). That doesn't affect this site.
