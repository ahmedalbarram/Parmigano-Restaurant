# FORN | فُرن

A bilingual concept for a fictional pizzeria in Damanhour. Stage 3 includes a persistent cart, editable review, local quote validation and a simulated receipt. No real orders, payments, personal details or external handoffs are accepted.

## Local preview in PowerShell

Tested with Node 26.13.1 and npm 11.20.0. From E:\FORN on a clean checkout run

```powershell
npm ci
npm run dev -- -H 127.0.0.1 -p 3000
```

Open http://127.0.0.1:3000/ar or /en. The root redirects to /ar. No account, environment file or database is required. For a production preview use

```powershell
npm run build
npm run start -- -H 127.0.0.1 -p 3210
```

Keep the preview local. The restaurant, opening hours, zones and prices are examples. No published service or verified location is implied.

## Edit guide

| Change | Path |
| --- | --- |
| Brand name, heading, ingredients and labels | messages/ar.json and messages/en.json |
| Header, site links and direction | app/[locale]/layout.tsx and components/Nav.tsx |
| Mark, postmark and accents | components/Graphics.tsx, components/Herb.tsx and app/icon.svg |
| Colors, fonts, spacing, motion and responsive cropping | app/globals.css and app/stage-two.css |
| Hero composition and loading | components/Hero.tsx |
| Home, kitchen story and delivery drawing | app/[locale]/page.tsx, components/Kitchen.tsx and components/DeliveryArt.tsx |
| Menu, search and filters | app/[locale]/menu/page.tsx, components/Catalog.tsx and lib/presentation.ts |
| Shared detail, sheet and direct links | components/Details.tsx, components/Sheet.tsx, components/Configurator.tsx, app/[locale]/@detail/ and app/[locale]/menu/[slug]/page.tsx |
| Hours, zones, mode and fixture prices in piastres | lib/catalog.ts |
| Extras, available stock, example allergen flags and selection pricing | lib/product.ts |
| Cart reducer, storage version, fees and opening-hours check | lib/cart.ts |
| Cart, add motion and item editing | components/Cart.tsx, components/Configurator.tsx and components/BagLines.tsx |
| Review, preset details, order styling and receipt | components/Checkout.tsx, components/Receipt.tsx, app/orders.css and the order section of messages/{ar,en}.json |
| Demo validation, retry key and local receipt | lib/demo-order.ts and app/api/demo/quote/route.ts |
| Original food assets and prompts | artwork/ |
| WebP export sizes and quality | scripts/photos.mjs and public/images/ |

Run `npm run photos` for the initial four cutouts and `node scripts/stage-two.mjs` for the remaining nine dishes and five story images. Re-align the two clip polygons via the shared --cut property if replacing the hero. The only mode is fixture. Database, staff sync and external integrations are absent.

Open /ar/menu/margherita?size=32&extras=mozzarella to preview a large pizza at 245 EGP. The menu accepts Arabic or English names and ingredients in either locale. Search and category state use q and group. Selection URLs carry only the size, extra IDs and quantity. The browser can copy them on localhost or HTTPS. If clipboard access fails the address bar contains the same selection. Demo prices are local estimates. All products start available. Add any slug to soldOut in lib/product.ts to exercise the disabled menu and direct detail states. Treat all allergen labels as fictional, pending verification before any real deployment.

## Simulated order

Stay on one origin throughout the demo. Development and production ports have independent browser storage. In /ar/menu add two 32 cm margheritas with extra mozzarella and one cola. Use the bag button or bottom bar to edit and continue to /ar/checkout. Pickup is 525 EGP. Delivery is 550 EGP for A and 565 EGP for B. The demo starts open for presentations. Select the closed override or Cairo schedule in the summary to rehearse closed states. Only fixed fictional information and predefined notes are available.

The cart lives in localStorage under forn.cart.v1 and holds only its version, product IDs, sizes, extra IDs and quantities. No customer data or prices are stored there. The draft, pending key and completed receipt use sessionStorage. An unchanged retry reuses its UUID. The same-origin demo quote endpoint rechecks selections, quantities, hours, stock, fees and current prices before the browser saves a receipt and clears the matching cart. A changed quote requires another confirmation. Offline and failed requests leave the cart intact.

The opaque /ar/order/[opaqueToken] receipt link works in the originating tab across reload and language switches. Browser storage is editable and unsuitable for real orders. This simulation has no server-side transaction or cross-device guarantees. Stage 4 will provide database isolation and persistent server orders.

## Review

Run `npm run lint`, `npm run typecheck`, `npm test` and `npm run build`, then `npm run e2e`. Playwright launches the production server on 3210 if needed and reuses it if already running. On Windows the checks use installed Edge. On other platforms run `npx playwright install chromium`. With the preview running, `node scripts/review.mjs` captures both locales. `node scripts/check-stage.mjs` captures selected interactions. `node scripts/demo-stage.mjs` records the kitchen and configurator with Playwright FFmpeg.

Run `node scripts/review-orders.mjs` to capture the Stage 3 screens in both languages. Run `node scripts/demo-orders.mjs` to record the mobile journey. See docs/PROGRESS.md for checkpoints, docs/ASSETS.md for art sources and docs/QA.md for verification. The original prompt, docs and art masters stay outside public/.
