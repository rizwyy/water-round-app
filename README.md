# Delivery round tracker

Multi-tenant version of the water-can tracker, built with Nuxt 3, TypeScript,
Tailwind CSS, Pinia and GSAP, backed by Supabase for auth and storage.

Each signed-up owner gets their own business profile and their own private
customer list — one owner never sees another owner's data. That's enforced
at the database level with row-level security, not just in the app code.

## 1. Set up the database

1. Open your Supabase project's SQL editor: https://supabase.com/dashboard/project/ahctcbpvbrdeoqrtwvva/sql
2. Paste in the contents of `supabase/schema.sql` and run it.
   This creates the `profiles` and `customers` tables with row-level
   security so each owner is scoped to their own rows.
3. In Authentication settings, you can turn off "Confirm email" while
   testing, so sign-up logs the owner straight in without an email step.

## 2. Configure the app

The `.env` file already has your project's URL and publishable key:

```
SUPABASE_URL=https://ahctcbpvbrdeoqrtwvva.supabase.co
SUPABASE_KEY=sb_publishable_0neRD8soPoNlx4W-go1d4w_LrOK72il
```

This key is safe to expose in client-side code — it's the publishable/anon
key, not a service-role secret.

## 3. Install and run

```bash
npm install
npm run dev
```

Then open http://localhost:3000. You'll land on the sign-up/sign-in page —
create an owner account, then you'll be walked through the one-time setup
(business name + what you deliver) before reaching the tracker.

## How multi-tenancy works

- Each owner is a row in Supabase Auth (email + password).
- `profiles.id` matches the auth user's id and stores their business name/type.
- `customers.owner_id` links every customer to one owner.
- Row-level security policies (in `supabase/schema.sql`) mean the database
  itself refuses to return or modify rows that don't belong to the
  logged-in owner — even if the app code had a bug, another owner's data
  can't leak through.

## Project structure

```
pages/            login.vue, index.vue (onboarding + dashboard)
stores/           Pinia stores: profile.ts, customers.ts
components/       GaugeBar, CustomerCard, AddCustomerForm, OnboardingForm
middleware/       auth.global.ts - redirects signed-out users to /login
utils/            businessTypes.ts - the water/gas/milk/medicine presets
types/            shared TypeScript types
supabase/         schema.sql - run once in the Supabase SQL editor
```

## Adding a new business type

Add an entry to the `BUSINESS_TYPES` array in `utils/businessTypes.ts` —
label, unit noun, default refill cycle. It'll show up automatically on the
onboarding screen.
