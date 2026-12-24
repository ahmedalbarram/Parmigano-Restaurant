# Customer sign-in

Customer routes are /ar/account and /en/account. Guests can still check out. The account lists up to 50 orders placed while signed in, newest first. Earlier guest orders keep their receipt links. Saved addresses are for the account address book.

## Supabase setup

1. Apply [the customer-account migration](../db/migrations/202612220001_customer_accounts.sql) in the SQL editor for the existing Parmejano Supabase project. It targets the deployed orders table with order_token. The earlier schema blueprint is a separate snapshot.
2. In Authentication, enable the email provider and public signup if customers should be able to register. Add the exact callback URL to the redirect allow list, including the locale query string. For the local preview use http://localhost:3210/auth/customer/callback?locale=ar and http://localhost:3210/auth/customer/callback?locale=en. Add the equivalent URLs for the review deployment. Open emailed links in the browser that initiated sign-in. If using an email code template, include the Supabase token so the customer can enter it on the same page.
3. To enable phone signup and sign-in, enable the phone provider and configure an SMS delivery provider. Keep provider credentials in Supabase. Verify delivery to a project-approved test number.
4. Use two disposable customer accounts and one staff account. Verify that customer A can save and edit an address, place a demo order and open it after signing in again. Verify customer B sees only B's addresses and order history. Verify the staff account can still operate the kitchen, and a customer account is rejected from the staff and admin portals. Review the deployed staff membership and order policies before opening public signup.

Auth identifies the verified email or phone. Signing in through two separate identifiers does not link them. The customer-facing form uses the existing Supabase publishable key. Orders bind to the authenticated session at insertion and cannot be claimed later through the account page.
