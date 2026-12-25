# Supabase Database Setup Guide

Run the three SQL migrations in your Supabase Dashboard **SQL Editor** in exact order:

1. `migrations/001_initial_schema.sql` — creates all tables, constraints, indexes, triggers, and `public.is_admin()`.
2. `migrations/002_rls_and_storage.sql` — enables strict single-admin Row Level Security on every table and configures the `portfolio-media` Storage bucket.
3. `migrations/003_seed_data.sql` — inserts the initial real content for SHANO NEXORA AI.

## Authorize Your Single Admin Account

1. In Supabase Dashboard, go to **Authentication → Providers → Email**.
2. Disable **Enable Sign Ups** (under Authentication → Sign In / Providers → User Signups, turn OFF "Allow new users to sign up").
3. Go to **Authentication → Users → Add user → Create new user** and create your account with `shayanmughal3322@gmail.com` and a strong password. Check **Auto Confirm User**.
4. Copy the generated user UUID from the Users table.
5. Run this in the **SQL Editor** (replace the placeholder UUID):

```sql
INSERT INTO public.admin_config (singleton, user_id, admin_email)
VALUES (true, 'PASTE-YOUR-AUTH-USER-UUID-HERE', 'shayanmughal3322@gmail.com');
```

Because `singleton` is the primary key with `CHECK (singleton)`, PostgreSQL itself guarantees that **only one administrator** can ever exist.
