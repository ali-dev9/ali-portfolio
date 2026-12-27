# Private owner setup

Apply this only to Ali’s confirmed Supabase test project and Vercel Preview project. Use the local adapter for work on this Windows machine until the hosted environment is ready.

## Local Studio

Run `npm.cmd run setup:local` from the project root before starting Next.js. It creates a private `.env.local` with a generated entry slug and password, or preserves an existing file. Open that file privately and use its entry slug on the local site. The local session expires after an hour and sign-out revokes it. Local data lives under `.portfolio-local/data/`, which is ignored by Git. Browser tests write to independent directories.

To choose a memorable entry, use `admin` followed by one or more digits. Keep any leading zeros in the value. For a new `.env.local`, the setup script accepts an `OWNER_ENTRY` value already set in the shell environment. For an existing file, edit just the `OWNER_ENTRY` line privately and restart Next.js. Only the configured entry serves sign-in. Plain `/admin` and other digit combinations return 404. Sign-in still requires the owner's username and password.

If Windows terminates the server during an atomic local save, stop all local instances, confirm none are running, and remove only a stranded `.portfolio-local/data/write.lock` before restarting. The last complete revision is in `state.json`. Keep local backups private.

## Supabase test project

1. In the designated test project, apply the SQL in `supabase/migrations/20261227000100_portfolio.sql` using the Supabase migration workflow or SQL Editor. The migration creates an empty public snapshot and an owner-only draft plus a private upload bucket.
2. Disable public signups in Supabase Auth. Keep the email/password provider enabled. In the Auth dashboard, create and confirm a single owner user with a strong unique password. Set the access-token lifetime to one hour or less.
3. Use the SQL Editor to register the actual Auth user UUID once. The singleton constraint stops this from overwriting an existing owner.

   ```sql
   insert into portfolio_internal.owner (user_id)
   values ('REPLACE_WITH_THE_CONFIRMED_AUTH_USER_UUID');
   ```

4. Store the same Auth UUID and email under `SUPABASE_OWNER_ID` and `SUPABASE_OWNER_EMAIL`. The independent `OWNER_USERNAME` is what the Studio login form accepts. The Supabase password stays with the owner and is entered only at sign-in.

## Vercel Preview

Link this workspace or its repository to the confirmed Vercel project. Set the following variables for **Preview** in the Vercel dashboard. Copy values there privately.

- `PORTFOLIO_BACKEND` set to `supabase`.
- `OWNER_ENTRY` set to either `admin` followed by digits or a private slug of 16–80 lowercase letters, digits and hyphens beginning with a letter or digit. Keep the current long slug during rollout. To switch later, update this value privately in Vercel and redeploy. `OWNER_USERNAME` is the owner’s chosen login name.
- `SUPABASE_URL` and `SUPABASE_PUBLISHABLE_KEY` from the test project.
- `SUPABASE_SERVICE_ROLE_KEY` as its secret server key or legacy service role key.
- `SUPABASE_OWNER_ID` and `SUPABASE_OWNER_EMAIL` from owner provisioning.

The Preview build checks for the server configuration. Studio routes are excluded from navigation and use no-index metadata. Keep the private entry slug out of project messages, screenshots and issue reports.

For the form, configure a verified Resend sender in `CONTACT_FROM`, a designated test inbox in `CONTACT_TO`, and a sending-scoped key in `CONTACT_RESEND_KEY`. The public social email is edited in Studio and can differ from the recipient. Preview should remain restricted to the test inbox until Ali approves a release.

## Hosted acceptance

- Open the Preview signed out in a separate browser context. Check desktop and mobile layout, available navigation, public links, and that the conventional admin URL has no editor.
- Sign in privately and save a homepage draft. Reload it, confirm the visitor still sees the published intro, then publish and reload the visitor. Confirm logout and that the private entry reverts to sign-in.
- Exercise ordering, cover and PDF replacement, and real image decoding. In Supabase, test with the publishable key alone and a non-owner account if available. The draft table or upload bucket should deny reads, and the public table should return projected content only. Confirm a draft-only media URL returns 404 and a saved draft CV preserves the bytes served at `/cv` until publication.
- Submit a designated test message through the hosted About page. Confirm the UI reports provider acceptance, then check the designated inbox separately. Validate a recoverable error using an authorized test configuration or a provider rejection.
- Record only the public Preview URL and verification outcomes in the handoff. Any production launch requires Ali’s decision.

The hosting and integration setup follows [Next.js Server Action security](https://nextjs.org/docs/app/guides/data-security), [Supabase RLS](https://supabase.com/docs/guides/database/postgres/row-level-security), [Supabase Storage access control](https://supabase.com/docs/guides/storage/security/access-control) and the [Resend send API](https://resend.com/docs/api-reference/emails/send-email).
