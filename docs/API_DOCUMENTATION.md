# Parmejano — Public API Documentation

All endpoints are read-only (except stateless demo `POST /api/contact`) and powered by `lib/parmejano.ts`.

| Method | Path | Description | Query Params |
| --- | --- | --- | --- |
| `GET` | `/api/restaurant` | Business profile, public links, feature flags | — |
| `GET` | `/api/categories` | All menu categories with published product counts | — |
| `GET` | `/api/products` | Published reference menu items | `category`, `q`, `featured=true` |
| `GET` | `/api/products/[slug]` | Single product + compatible toppings (`404` if unpublished) | — |
| `GET` | `/api/toppings` | Extra toppings catalog | `category` |
| `GET` | `/api/opening-hours` | Opening hours & conflict metadata | — |
| `POST` | `/api/contact` | Zod-validated demo inquiry (does NOT email or persist) | JSON `{ name, phone, message }` |

All monetary values use integer piastres (`*Piastres`) in JSON responses with `currency: "EGP"`.
