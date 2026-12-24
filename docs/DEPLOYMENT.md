# Parmejano — Deployment Guide

## Prerequisites
- Node.js 20+
- PostgreSQL 15+ (optional until switching from fixture mode to live DB mode)
- Environment variables configured from `.env.example`

## Local Verification Commands (PowerShell)
```powershell
npm run lint
npm run typecheck
npm run build
npm test
```

## Production Run
```powershell
npm run start -- -p 3210
```

## Database Blueprint
Schema is documented in `db/schema.sql`. Keep `feature-flags.json` in `demoMode: true` and `livePayments: false` until PostgreSQL, auth, and owner verification are complete.

## SEO Note
`app/robots.ts` currently disallows crawling and `app/[locale]/layout.tsx` sets `noindex, nofollow` because this is an unofficial demo concept. Only enable indexing after owner sign-off.
