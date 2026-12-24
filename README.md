# Parmejano Restaurant | بارميجانو ريستورانت

Full-stack bilingual (**Arabic RTL / English LTR**) web platform for **Parmejano**, an authentic Neapolitan wood-fired pizzeria in **Kafr Abdo, Alexandria, Egypt** (*True Neapolitan Mastery*).

Built with **Next.js 16 (App Router + Turbopack)**, **React 19**, **TypeScript**, **Motion**, **Three.js**, and **Supabase** (PostgreSQL + Auth + SSR Cookies + Row Level Security + Realtime).

---

## Live Features

### Customer Experience
- **Bilingual Storefront (`/ar` & `/en`)**: Full RTL/LTR layout mirroring, Arabic (`El Messiri` + `Cairo`) & English (`Caveat` + `Outfit`) typography, Light & Dark theme toggle, and auto-hiding header.
- **Interactive Menu (`/menu`)**: 60+ Parmejano items loaded live from Supabase with category tabs (`Pizza`, `Appetizers`, `Hot Drinks`, `Cold Drinks`, `Sweet Pizza`), live bilingual search, `Large cards` / `Compact grid` modes, sold-out awareness, and **Shared-Element flying image transitions** into product details.
- **Build Your Own Pizza (`/build`)**: Visual 2D canvas configurator **plus an interactive 3D 360° preview (`Three.js`)** where chosen toppings drop onto the pizza with gravity & bounce physics.
- **3D & Motion Highlights**:
  - **Wood-Fired Oven 3D (`Three.js`)**: Interactive dome oven with flickering fire lighting, rising embers, and drag rotation.
  - **Scroll-Driven Cheese Pull (`CheesePull`)**: Mozzarella strand stretching and slice lift synchronized with scroll progress & velocity + live Stretch % meter.
  - **Interactive 3D Box Unbox (`BoxUnbox`)**: Drag-to-rotate pizza box that hinges open on scroll with steam effects and clickable thermal hotspots.
  - **Animated Kafr Abdo SVG Route Map**: Parmejano delivery scooter riding along the drawn route from the Kafr Abdo branch to the customer's door as you scroll.
  - **Real Venue Media**: 12 real Parmejano videos (`VideoReel` with hover/scroll autoplay + fullscreen modal) and 24 real photos (`VenueGallery` with tabs & lightbox).
  - **Slice Wheel Roulette & Party Calculator**: Interactive drag wheel and group pizza/drinks calculator.
- **Ordering, Cart & Live Tracking (`/checkout`, `/order/[token]`)**: Persistent cart, simulated payment options (`Cash`, `Card on delivery`, `InstaPay`, pending online gateway), Supabase order persistence, live order-status stepper polling, and post-order **Star Ratings & Reviews** once completed.
- **Customer Account (`/account`)**: Order history, saved addresses, and a **3D Holographic Loyalty Card** tracking oven stamp progress across orders.
- **Brand Pages**: `/about`, `/contact`, `/reservations` (saved directly to Supabase), `/faq`, **«What Guests Say / قالوا عن بارميجانو»** reviews section, animated **Social Media Hub**, and **Move to Top** scroll-progress footer button.

### Operations & Admin Portals (Private / `noindex`)
- **Staff Portal (`/staff/login` → `/staff`)**: Role-based access (`owner`, `manager`, `kitchen`, `admin`) powered by `@supabase/ssr` + RLS:
  - Live **Orders** queue with **Supabase Realtime** updates and workflow transitions (`new → accepted → preparing → ready → out_for_delivery → completed`).
  - Live **Table Reservations** management (`confirm` / `cancel`).
  - **Menu Availability & Pricing** toggles (price edits restricted to `owner`/`manager`/`admin`).
  - **Best Sellers (`get_best_sellers`)** live sales ranking & **Customer Reviews** moderation (Owner/Manager/Admin only).
- **Admin Console (`/admin/login` → `/admin`)**: Full CRUD control for the site administrator across **Orders**, **Reservations**, **Products**, **Media Assets (Photos & Videos)**, **Users & Staff Roles**, **Customer Reviews**, **Contact Messages**, **Best Sellers**, **Restaurant Settings** (opening hours, delivery fees, zones, phone & address), and **UTF-8 CSV exports**.

---

## Official Branch & Social Links

- **Location:** Kafr Abdo, Alexandria, Egypt
- **Phone / WhatsApp:** [`+20 101 625 6336`](https://wa.me/+201016256336)
- **Instagram:** [@parmejanoo](https://www.instagram.com/parmejanoo?hvrq=MXBrZ256eDlpcTdpMw==)
- **TikTok:** [@parmejano8](https://www.tiktok.com/@parmejano8?_r=1&_t=ZS-9CSBkJjky0O)
- **Facebook:** [Parmejano Facebook](https://www.facebook.com/share/1CvYdoMAVS/)
- **Google Maps:** [Parmejano Kafr Abdo](https://www.google.com/maps/search/?api=1&query=Parmejano+Kafr+Abdo+Alexandria)
- **Talabat:** [Parmejano on Talabat](https://www.talabat.com/egypt/parmejano)

---

## Tech Stack

| Layer | Technology |
| --- | --- |
| Framework | Next.js 16 (App Router, Turbopack, `proxy.ts`) |
| UI & Language | React 19, TypeScript 5 (strict), Tailwind CSS v4 |
| Motion & 3D | Motion for React, Three.js (`WoodOven3D`, `Pizza3DPreview`), CSS 3D |
| Backend & DB | Supabase (PostgreSQL, Auth, SSR Cookies, RLS, Realtime) |
| Validation | Zod, React Hook Form |
| Testing | Vitest (unit), Playwright + axe-core (e2e & accessibility) |

---

## Database Schema (Supabase)

- `restaurant_info` — Branch identity, contact info, social links, delivery fees & zones
- `opening_hours` — Daily hours and localization labels
- `categories` — Menu categories & display ordering
- `products` — Full Parmejano catalog (prices in integer piastres, availability, published/featured flags)
- `toppings` — Extra toppings linked to compatible categories
- `media_assets` — Venue photos & reel videos
- `orders` — Customer orders with token-scoped RLS receipts & Realtime updates
- `order_reviews` — Post-delivery 1–5 star ratings & comments
- `reservations` — Table reservation requests with Realtime updates
- `contact_messages` — Contact form submissions
- `staff_members` — Role-based staff authorization (`admin`, `owner`, `manager`, `kitchen`)

---

## Local Development

### Prerequisites
- Node.js 20+ (tested with Node 26 & npm 11)
- A Supabase project

### Setup

```powershell
# 1. Install dependencies
npm ci

# 2. Configure environment variables
Copy-Item .env.example .env.local
```

Set these values in `.env.local`:

```env
NEXT_PUBLIC_SUPABASE_URL=https://YOUR_PROJECT.supabase.co
NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY=YOUR_PUBLISHABLE_KEY
```

### Run

```powershell
# Development server
npm run dev -- -p 3210

# Production build & preview
npm run build
npm run start -- -p 3210
```

Open `http://localhost:3210/ar` (Arabic) or `http://localhost:3210/en` (English).

---

## Quality Checks

```powershell
npm run lint
npm run typecheck
npm run test
npm run build
npm run e2e
```

---

## Project Structure

```text
app/
  [locale]/              # Bilingual routes (home, menu, build, checkout, account, about, contact, reservations, faq, staff, admin)
  api/                   # REST endpoints (products, categories, toppings, media, orders, reviews, reservations, contact, staff, admin)
  auth/                  # SSR sign-out and auth callbacks
components/              # UI, motion, 3D (WoodOven3D, Pizza3DPreview, LoyaltyCard3D), maps, and dashboards
lib/                     # Supabase clients/repo, cart pricing, builder logic, social links, localization
public/
  images/                # Optimized WebP product & beverage cutouts
  media/parmejano/       # Real branch branding, photos, and reel videos
messages/                # Arabic & English translation dictionaries
tests/                   # Vitest unit tests & Playwright E2E specs
```

---

## Deployment (Vercel)

1. Import `ahmedalbarram/Parmigano-Restaurant` into **Vercel**.
2. Add environment variables in **Project Settings → Environment Variables**:
   - `NEXT_PUBLIC_SUPABASE_URL`
   - `NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY`
3. Deploy — pushes to `main` redeploy automatically.

---

## Author

Developed by **Ahmed Mahmoud Elbarram** — Web Developer & Graphic Designer.
