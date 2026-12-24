# Stage 1 QA

Windows, Node 26.13.1, npm 11.20.0, Next 16.5.3, React 19.3.1, TypeScript 5.9.3. Test target was the production server at http://127.0.0.1:3210. Playwright 1.66.1 used installed Edge 159.0.4402.72 in headless mode. The downloaded Chromium headless executable failed to launch with spawn UNKNOWN. Edge worked without a change to browser security settings.

| Command | Final result |
| --- | --- |
| npm run photos | Generated four framed PNG masters and nine WebP variants |
| npm run lint | Passed with no lint diagnostics |
| npm run typecheck | Passed after adding an explicit pizza type guard |
| npm test | 2 fixture tests passed |
| npm run build | Passed, including static generation of Arabic and English home and menu |
| npm run start -- -H 127.0.0.1 -p 3210 | Started, /ar returned HTTP 200 |
| npm run e2e -- --reporter=list | 17 passed in 52.3 seconds on final build |
| node scripts/review.mjs | 30 PNGs, both locales at 320, 390, 768, 1024 and 1440 CSS px |
| node scripts/clip.mjs | Recorded and sampled a 6.76-second desktop WebM |

## Coverage

- Verified root redirect, directions, CTA visibility, image decoding, no horizontal overflow, branch anchor, featured item link and price, sticky menu clearance, category anchor and locale switch retaining the hash. No console errors or uncaught page errors in those tested journeys.
- Tested touch on an emulated 390 × 844 device with DPR 3, back navigation, fast scroll reversal, keyboard navigation, Escape and return focus, reduced motion, desktop slice settling and product hover. Axe reported no violations for the selected WCAG A/AA tags on home and menu at 390 and 1440 in both languages. This is a limited automated check.
- Visually reviewed phone and desktop imagery and video samples. The recording includes initial browser load, font swap and progressive image decoding. The 720 × 450 reflow check showed no horizontal overflow on any route. At that short height a small scroll reveals the full CTA. This was a viewport simulation, not actual browser zoom.
- Menu thumbnails are 19,432–71,346 bytes. Phone hero choices are 92,114 and 184,800 bytes. The 390px DPR 3 emulation selected the 960px export. The largest desktop candidate is 398,030 bytes.
- Pending later review: real phone, real 200% browser zoom, manual screen reader pass, Lighthouse, measured CLS and LCP, and other browser engines. Cart, checkout, staff, persistence and order-state tests belong to later checkpoints.

## Review files

See review/ar-390.png and review/ar-1440.png for first screens. Replace ar with en for English. Append -full or -menu before .png for the full page or menu. See review/forn-demo.webm for movement, the featured item link and locale switch.

Manual check: open /ar, follow the first featured pizza and confirm 25 cm at 155 EGP and 32 cm at 210 EGP. Switch to English. The Margherita row should remain highlighted. On a narrow screen open navigation, press Escape and verify focus returns to the toggle.

## Stage 2 QA

The current check supersedes the read-only menu journey above. Used local production on port 3210 with Playwright and installed Edge. Mobile and touch are browser emulation.

| Command | Outcome |
| --- | --- |
| node scripts/stage-two.mjs | 14 additional PNG masters and 28 WebP variants. Largest new menu export 63,224 bytes. Largest kitchen still 154,796 bytes. |
| npm run build | Passed. Generated home pages and compiled dynamic menu, intercepted and direct detail routes. |
| npm run typecheck and npm run lint | Both passed. |
| npm test | 5 tests passed across 2 files. |
| npm run e2e -- --reporter=list | 25 passed. Final run took 1.6 minutes. |
| node scripts/check-stage.mjs | Arabic menu, detail, large plus cheese, story and delivery captures at 320, 390, 768 and 1440 px. Verified 245 EGP and focus return at all four sizes. |
| node scripts/review.mjs | Captured 30 images across both locales and 320, 390, 768, 1024 and 1440 CSS px in docs/review-stage2/. |
| node scripts/demo-stage.mjs | Recorded and sampled docs/review-stage2/stage-two.webm, a 16.92 second interaction from kitchen to configuration. |

The suite covers both directions, five viewport widths, keyboard focus, Escape, touch and fast scroll, price changes, locale transfer and refresh, Back and Forward, search reset, category persistence, quantity bounds, single-size products, missing products, reverse scrolling, reduced motion and static server content. Axe scans covered both home and menu locales at 390 and 1440, plus the English product dialog. No violations were reported in the final selected automated scans. A separate touch check restored the 32 cm margherita with extra cheese at 245 EGP after Back and Forward at 390 px.

An initial navigation test found a native hash history entry that left the dialog open. App Router links and focus restoration resolved it. A later accessibility run measured 4.13:1 while price text was fading. The stronger fade now applies only to photography. Another check found that Forward could restore stale server choices. The active URL now supplies the current selection, with a regression test for size and olives.

Manual rehearsal for this stage: open /ar/menu, search for Margherita, open the result, select 32 cm and mozzarella. Expect 245 EGP. Increase quantity to two for 490 EGP. Switch to English and reload. Check the same price and choices. The next stage adds the cart. Physical phones, field performance, checkout and staff flows remain outside these results.

## Stage 3 QA

Windows, local production build at http://127.0.0.1:3210 and a separate development smoke test at http://localhost:3000. Playwright used headless Edge. Keep the same origin when checking storage.

| Command | Observed result |
| --- | --- |
| npm run lint | Passed |
| npm run typecheck | Passed |
| npm test | 10 passed across 3 files |
| npm run build | Passed including localized checkout, receipt and the demo quote endpoint |
| npm run e2e -- --reporter=list | 31 passed before the development drawer fix |
| npm run e2e -- tests/e2e/orders.spec.ts --reporter=list | All 6 order tests passed on the rebuilt production preview after the fix |
| node scripts/review-orders.mjs | 50 screenshots of configuration, menu, cart, checkout and receipt in both languages at 320, 390, 768, 1024 and 1440 CSS pixels. Zone A showed 550 EGP in all ten runs. |
| node scripts/demo-orders.mjs | Recorded a 390 × 844 touch journey. Reviewed sampled frames of the [recording](review-stage3/order-demo.webm). |

The development smoke test exposed a drawer that immediately closed when React replayed mount effects. Moving open and close into the same drawer effect fixed this. Retested /ar, /en and /ar/menu with HTTP 200, opened the cart and reached checkout and a 245 EGP receipt on port 3000. Repeated lint, typecheck, unit tests and build after this change.

Price checks covered 245 EGP per large margherita with mozzarella, 490 for two, 525 with cola for pickup, 550 for zone A and 565 for zone B. See the [one-minute walkthrough](DEMO.md).

Order tests covered cart edits, merging and limits, stale entries, reload and language changes, receipt isolation in a separate browser context, closed and offline states, a failed request followed by a retry with the same key, double submission and reconfirmation after a quote change. Selected axe checks passed for the drawer, checkout and receipt. Reduced motion suppressed the item flight. Visual review led to adjustments for Arabic controls, price display and notification placement.

These are local browser and emulation results. Physical devices, actual 200% browser zoom and field performance remain unverified here. There is no real payment, persistent server order, staff view or cross-device receipt in Stage 3.
