# AgriRoute Intelligence

**Direct Farmer-to-Buyer Agricultural Marketplace**

AgriRoute Intelligence connects farmers directly with agricultural buyers (wholesalers, retailers, supermarkets, restaurants, food processors, vendors, and exporters) so farmers can showcase available produce, compare offers, communicate directly, and plan logistics without relying solely on intermediaries.

---

## Implemented Modules

1. **Landing Page**: Hero overview, Problem & Solution comparison, 5-step How It Works guide, featured produce showcase, sample illustrative stories, and FAQ.
2. **Role-Based Authentication & Profiles**: Separate registration flows for Farmers, Buyers, Transport Providers, and Storage Providers, with privacy controls (`show_phone_to_buyers` off by default), avatar uploads, notification preferences, and verification requests.
3. **Farmer Module**: Farmer Dashboard, 15-field Publish/Edit Produce Form with multi-image upload, My Produce inventory management (draft, publish, pause, resume, update quantity, mark sold, delete).
4. **Direct Buyer-to-Farmer Marketplace**: Explore Produce with search, multi-criteria filtering (category, district, state, quality, quantity, price range, availability date), sorting, Produce Details page, Direct Purchase Enquiry submission, and Listing Reporting.
5. **Enquiries, Counteroffers & Messaging Inbox**: Farmer & Buyer Inboxes with status tracking, counteroffer workflow, explicit sale confirmation (`Confirm Sale Completed`), status timeline, and direct in-app chat.
6. **Market Price Reference & Net Return Calculator**: Recharts crop/market reference explorer (clearly labeled as Demonstration Reference Data) and automatic Net Return Calculator with side-by-side buyer offer comparison.
7. **Transportation & Storage Discovery**: Service directories and enquiry forms for farm transport and cold/dry storage facilities.
8. **Admin Dashboard**: Protected moderation interface for user management, listing moderation, reported content review, and buyer/provider verification approvals.

---

## Supabase Backend Setup

> **Note on Unconfigured State**: When `VITE_SUPABASE_URL` and `VITE_SUPABASE_ANON_KEY` are not set, the app runs in **Demonstration Preview Mode** with clearly labeled sample data and an optional local-only UI Preview switcher. Live registration, login, database persistence, and Storage image uploads remain unconfigured until Supabase credentials are provided.

### 1. Create a Supabase Project
Create a project at [supabase.com](https://supabase.com).

### 2. Run the SQL Migration
Open the **Supabase SQL Editor** and execute:
- [`supabase/migrations/001_initial_schema.sql`](supabase/migrations/001_initial_schema.sql)

This creates:
- Tables: `profiles`, `produce_listings`, `buyer_enquiries`, `messages`, `saved_listings`, `transport_providers`, `transport_enquiries`, `storage_facilities`, `storage_enquiries`, `transactions`, `reports`, `verification_requests`
- Privacy-safe view: `public_profiles`
- Auth trigger: `handle_new_user()` (prevents client-side admin self-assignment)
- Row Level Security (RLS) policies on every table
- Storage buckets `produce-images` and `avatars` with owner-scoped upload policies

### 3. Configure Frontend Environment Variables
Copy `.env.example` to `.env` and fill in your **public anon/publishable key** only (never expose `service_role` keys in frontend code):

```env
VITE_SUPABASE_URL=https://your-project-ref.supabase.co
VITE_SUPABASE_ANON_KEY=your-public-anon-key
```

### 4. Grant Admin Access Safely
Client signup intentionally blocks creating `admin` accounts directly. After registering your admin user normally, promote that account in the Supabase SQL Editor:

```sql
update public.profiles
set role = 'admin', verification_status = 'verified'
where email = 'your-admin@example.com';
```

---

## Local Development & Verification

```bash
npm install
npm run dev
npm run lint
npm run build
```

---

## GitHub Pages Deployment

1. Push this repository to GitHub (`main` branch).
2. In **Repository Settings → Secrets and variables → Actions → Variables**, add:
   - `VITE_SUPABASE_URL`
   - `VITE_SUPABASE_ANON_KEY`
3. In **Repository Settings → Pages**, set Source to **GitHub Actions**.
4. The workflow in [`.github/workflows/deploy.yml`](.github/workflows/deploy.yml) automatically builds with `VITE_BASE_PATH=/<repo-name>/` and deploys `dist/`. Routing uses `HashRouter` so all deep routes resolve cleanly without 404s on GitHub Pages.
