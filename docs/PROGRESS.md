# FORN · checkpoints

## 0 — Inspection and plan

The workspace held only FORN-Complete-Master-Prompt.md. No Git repository or project instructions were found. No reference screenshot was supplied. Ahmed approved using the written art direction. Keep the brief and art masters outside public/.

Windows PowerShell, Node 26.13.1, npm 11.20.0. Use the Next App Router, strict TypeScript, Tailwind and custom properties. Use CSS for this first motion sequence. Add Motion for coordinated interactions and the form, persistence and auth libraries at their respective stages.

1. Build the bilingual poster and read-only fixture menu. Check the narrow layout first, then desktop. Stop for art review.
2. Add the kitchen story, fulfillment illustrations, catalog controls and accessible product routes.
3. Add cart, local price validation, simulated checkout and receipt.
4. Add the isolated database, staff authentication, authoritative quotes and orders.
5. Add staff actions and prove session isolation.
6. Finish art, accessibility, performance, SEO and deployment documentation. No publishing.

## File map

- app/[locale]/ serves home and menu. app/globals.css owns tokens, layout and entrance timing.
- components/ holds the brand, navigation, hero and menu sections. messages/ holds all copy.
- lib/catalog.ts owns fixtures and example fees. public/images/ holds runtime exports. See ASSETS.md.
- tests/ holds Vitest and Playwright checks. docs/QA.md records results.

## Source notes and assumptions

Use the brief's notes on Pizza Pilgrims for the single main action, Impasto for the future skippable kitchen story, Marco’s and Papa John’s Egypt for visible sizes and prices, and the Pizza Pizza Webby case for a narrow-screen guest journey. No external designs, assets or code imported from those sites.

All restaurant data is fictional. No public contact links, real location, checkout, APIs or staff login in this slice. Use native category anchors and links to the corresponding size rows until the configurator is ready. Hide the cart and other unfinished actions.

## 1 — Visual preview

Built localized static home and menu routes, RTL and LTR header, oven mark, favicon, responsive food photography, illustrated stamp, entrance sequence, reduced motion, mobile navigation, three signature links, short story introduction, branch details and demo disclosure. Menu prices are in integer piastres. Example hours are 12:00 to 23:00 Cairo time. These are display values only.

The supplied text defined the landmarks. No pixel comparison was possible without the reference image. The first review exposed an overcropped slice, uneven Arabic copy, a wrapped English action and a narrow cut artifact. The second pass rotated and reframed the intact composition per locale, balanced the copy, tightened the action group, added subtle paper grain and traced the transparent gap more closely. The phone layout prioritizes the CTA over the food photograph. The hand-torn edge connects the poster to the menu.

The story anchor currently leads to a short introduction. Only the three featured dishes have photographs. Sizes link to readable menu rows. Cart and customization controls remain hidden. See QA.md for measured checks. The full ordering rehearsal is pending later stages.

**Review stop.** Next is Stage 2 after Ahmed's review. Preserve his changes, inspect the workspace and any available Git diff first. Expand the kitchen story into five beats, create delivery and catalog art, add search, deep links and the shared configurator. Do not publish.

## 2 — Story, menu and product configuration

Ahmed asked to continue the existing style and defer subjective design revisions until the end. Kept the Stage 1 art direction. There is still no Git repository to diff. Inspected existing sources, the new AGENTS.md and the installed App Router routing guides. Kept the separate development server untouched.

- Five locally generated kitchen stills switch at viewport center in both directions. The arch stays pinned on taller desktops. Small screens, reduced motion and no JavaScript show five individual image-caption pairs. Delivery artwork uses one-shot SVG and CSS animation with readable branch text.
- The fixture menu shows all 12 dishes with separate local photographs. Bilingual ingredient and name search, four filters, reset, example allergens and sold-out handling use shared data. Everything starts in stock.
- Home and menu links open the same native modal, styled as a phone sheet. A direct URL or refresh opens a full page. The size, extra IDs and quantity live in the URL for sharing and switching locales. Changing language from a sheet opens the translated full page with the same selection. Added Motion for the coordinated desktop image transition.
- The total is a price preview. A large margherita with mozzarella costs 245 EGP. The copy action copies only the selected product URL. No cart, submitted orders, real delivery, customer data, payment or staff workflow at this stage.

Review found and fixed a lost focus return after using the branch anchor, lost choices on Forward and low contrast during staggered price entry. Results are in QA.md. Files and editable settings are indexed in README.md. Generated images, rights and prompt sets are documented in ASSETS.md.

**Next checkpoint is Stage 3.** Preserve later edits and postpone aesthetic changes. Add a versioned cart, exact-choice merge and limits, accessible add feedback and flight, simulated checkout and receipt, closed and failure states, duplicate prevention and the 550/525 EGP pricing tests. Do not publish.

## 3 — Guest cart and simulated checkout

Kept the existing direction and deferred the broader design review. No Git metadata was available. Checked the workspace, installed Next.js guide and existing code before integrating. Added React Hook Form and Zod, preserving the npm lockfile.

- Header and mobile cart, count animation, accessible add feedback, motion-aware thumbnail flight, editable quantities and variants, exact-choice merge with a limit of ten. Same-origin tabs see cart updates via storage events. Invalid entries are discarded with a notice.
- Pickup and two delivery zones, fixed fictional identity and masked phone, address conditional on delivery, preset notes and a pay-on-receipt simulation. The demo defaults to open for presentations. Closed and Cairo-hours modes are selectable.
- Stateless same-origin quote validation and explicit reconfirmation on price change. Added an in-flight guard, a tab-scoped retry key and a snapshot of confirmed amounts. Receipt refresh and locale switching work in the originating tab. No actual purchase or staff sync.
- Narrow-screen review led to moving feedback away from filters, dismissing it on opening the cart, adjusting RTL controls and showing revised amounts per line. See QA.md for actual results and README.md for the edit map.

**Review stop.** Stage 4 is next after Ahmed's instruction. Reinspect changes. Implement isolated PostgreSQL workspaces, migrations and seeds, protected staff sessions, authoritative transactional order creation and protected persistent receipts. The demo override is for fixture mode only. No publication or real customer details.
