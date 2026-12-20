# Portfolio setup

## Database and deployment

1. Run `supabase/migrations/001_portfolio_init.sql` in the SQL editor for the intended Supabase project. It creates the tables, enables RLS without public Data API policies, and inserts starter content without overwriting existing IDs. The starter section will restore missing starter IDs if run again; remove it when that is not desired.
2. In Vercel, set `DATABASE_URL` to the server-side PostgreSQL connection string for that project and `ADMIN_PASSWORD` to a strong, unique secret. Optionally set `AUTH_SECRET` to a separate, long random session-signing secret. Never prefix these with `NEXT_PUBLIC_`.
3. Redeploy and check `/api/health`, log in through Admin, and verify edits on a second device. The database connection must use a role that can access the RLS-protected tables (normally the Supabase server-side connection role); the browser never receives this credential.

Public data is fetched without caching on load, on return to the tab, and every 30 seconds while visible. Admin image fields accept public HTTP(S) image URLs, not file or base64 uploads. Existing browser-only catalog data is not automatically migrated; export a backup from the old dashboard before switching, replace any embedded data URLs with publicly hosted image URLs, then import the complete JSON backup in the new dashboard. Import replaces the full catalog in one transaction.

Sessions use a signed, HTTP-only, SameSite=Lax cookie with an eight-hour expiry. Logout clears the browser cookie; as with stateless cookies, a copied token remains valid until expiry. Rotate `AUTH_SECRET` (or `ADMIN_PASSWORD` if no separate secret is set) to invalidate existing sessions. **Configure a distributed rate limit for `/api/admin/login` at the deployment edge (e.g. Vercel WAF)** before using this password-based login in production; application code does not provide distributed brute-force protection. Serve the app over HTTPS.

## Checks

Run `npm run typecheck`, `npm run build`, and `npm run test:portfolio`. The latter uses an in-memory PostgreSQL emulator; it does not exercise actual Supabase, PostgreSQL transactions, network connectivity, or RLS. Verify those separately against a disposable Supabase database before deploying.
