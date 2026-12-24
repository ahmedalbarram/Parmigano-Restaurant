# Parmejano — Verification Checklist

Before switching from **demo mode** to a live production launch:

- [ ] Owner confirms official restaurant website status & removes unofficial concept notice.
- [ ] Owner confirms daily opening hours (resolve `13:00` vs `11:00` conflict).
- [ ] Owner verifies every product price, portion size, chicken wing count, and Red Bull price.
- [ ] Owner approves or removes `black-pizza`.
- [ ] Owner supplies official Instagram, Facebook, TikTok, WhatsApp, and email (or keeps hidden).
- [ ] Owner supplies licensed food & interior photography for `public/images/parmejano/`.
- [ ] Connect real PostgreSQL database using `db/schema.sql` and configure `.env` secrets.
- [ ] Run owner-approved legal review for Privacy, Terms, Refund/Cancellation, and Allergen disclaimers.
- [ ] Update `app/robots.ts` and layout `robots` metadata to allow indexing only after launch approval.
