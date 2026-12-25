# SHANO NEXORA AI — Personal Portfolio & Admin CMS

> **Founder:** Shayan Baig  
> **Tagline:** Build Smarter. Automate Better.  
> **Location:** Peshawar, Pakistan

A complete, responsive, dynamic personal AI engineering portfolio with a **strict single-admin, password-protected Admin Dashboard** powered by **React, TypeScript, Tailwind CSS, Framer Motion, Supabase (PostgreSQL + Auth + Storage)**, ready for **GitHub** and **Vercel** deployment.

---

## Features

### Public Portfolio (`/`)
- **Sticky Navigation Bar** with smooth scrolling, active section highlighting, mobile drawer, and dark/light theme toggle.
- **Hero Section** with bilingual Urdu (`السلام علیکم! میری ویب سائٹ پر خوش آمدید۔`) & English greetings, real profile photo support (`/shayan-profile.png`), primary/secondary CTAs, and GitHub/LinkedIn buttons (shown automatically when configured).
- **About Me** section featuring brand identity, education summary, location (Peshawar, Pakistan), mission, and current learning focus — no private phone number or home address.
- **Education Timeline** for Abasyn University (BSCS), Muslim Education (Intermediate), and Superior Model School (Matriculation).
- **Technical Skills** organized by category, honestly distinguishing `Learning`, `Practicing`, and `Working Knowledge` (zero invented percentages or certifications).
- **Featured Projects** with category filter pills, detail modal, dedicated project pages (`/projects/:slug`), and automatic draft hiding.
- **AI Learning Journey** tracking 13 roadmap stages with real counts for `Completed`, `Currently Learning`, and `Planned`.
- **Goals & Vision** brand-gradient showcase with Mission and Vision.
- **Social Media** supporting GitHub, LinkedIn, Instagram, TikTok, Facebook, and YouTube (icons automatically stay hidden when disabled or URL is empty).
- **Contact Section** with email button (`shayanmughal3322@gmail.com`) and validated contact form saving securely to Supabase with honeypot + cooldown + database spam trigger protection.
- **SEO & Accessibility:** dynamic page title, meta description, Open Graph tags, favicon support, `robots.txt`, `sitemap.xml`, custom 404 page.

### Private Admin Dashboard (`/admin/login` → `/admin/dashboard`)
- **Overview** with real database counts only (no fake statistics).
- **Profile Management** (personal name, brand, title, tagline, photo upload, location, email, intros).
- **Hero Section** management (heading, subtitle, greetings, image, button texts & destinations).
- **About & Vision** content management.
- **Education Management** (full CRUD, reorder, show/hide).
- **Skills Management** (full CRUD, categories, status levels, reorder, show/hide).
- **Projects Management** (full CRUD, image upload, tech stack tags, GitHub/demo links, featured toggle, draft/publish, reorder).
- **Learning Journey** management (full CRUD, quick status switcher, reorder).
- **Social Media Management** (add/edit URLs, enable/disable, reorder, preview links).
- **Contact Messages Inbox** (private admin-only inbox with search, status filters, mark read/unread/archive, reply by email, delete with confirmation).
- **Media Library** (Supabase Storage upload, 5 MB & MIME validation, copy URL, delete).
- **Website Settings** (SEO title/description/keywords, tagline, logo, favicon, OG image, brand colors, theme, footer text).
- **Security Settings** (change password, reset link, live RLS admin verification, security checklist).

---

## Project Structure

```text
├── public/
│   ├── favicon.svg
│   ├── robots.txt
│   ├── sitemap.xml
│   └── shayan-profile.png      # Add your real profile photo here
├── supabase/
│   ├── migrations/
│   │   ├── 001_initial_schema.sql
│   │   ├── 002_rls_and_storage.sql
│   │   └── 003_seed_data.sql
│   └── README.md
├── src/
│   ├── admin/                  # Login, ProtectedRoute, AdminLayout, Dashboard + 13 panels
│   ├── components/             # BrandLogo, ProfileAvatar, Navbar, Footer, ProjectModal, etc.
│   ├── hooks/                  # useAuth, usePortfolioData, useTheme, useActiveSection
│   ├── lib/                    # supabase client, defaults, storage media helpers
│   ├── pages/                  # HomePage, ProjectDetailPage, ResetPasswordPage, NotFoundPage
│   ├── sections/               # All 9 public portfolio sections
│   ├── types/                  # TypeScript database interfaces
│   └── utils/                  # validation, URL sanitization, helpers
├── .env.example
├── vercel.json
└── README.md
```

---

## Adding Your Real Profile Photo

This project intentionally does **not** include a generated/fake face image.

- **Option 1 (before connecting Supabase):** Place your real photograph at `public/shayan-profile.png`.
- **Option 2 (after connecting Supabase):** Sign in to `/admin/dashboard` → **Profile Management** → **Upload Profile Photo**, then click **Save Changes**.

---

## Local Development Setup

### Prerequisites
- Node.js 18+ (tested with Node 26)
- npm

### 1. Install dependencies
```bash
npm install
```
*(On Windows PowerShell if script execution policy blocks `npm`, use `npm.cmd install`.)*

### 2. Configure environment variables
Copy `.env.example` to `.env`:
```bash
cp .env.example .env
```
Fill in your **public** Supabase keys (never use `service_role` keys here):
```env
VITE_SUPABASE_URL=https://YOUR_PROJECT_REF.supabase.co
VITE_SUPABASE_ANON_KEY=YOUR_SUPABASE_ANON_PUBLIC_KEY
VITE_ADMIN_EMAIL=shayanmughal3322@gmail.com
```

### 3. Run the development server
```bash
npm run dev
```

### 4. Type-check and build for production
```bash
npm run typecheck
npm run build
npm run preview
```

---

## Supabase Backend Setup (Required for Live CMS & Contact Form)

> **Status note:** Until `VITE_SUPABASE_URL` and `VITE_SUPABASE_ANON_KEY` are added to `.env` (or Vercel Environment Variables), the public portfolio renders using your initial starter content (`src/lib/defaults.ts`), and the Contact Form / Admin Login honestly indicate that Supabase is not connected yet. There is **no** insecure frontend-only password bypass.

### Step 1: Create a Supabase Project
1. Sign up at [supabase.com](https://supabase.com) and create a new project.
2. Choose a strong database password and save it safely.
3. Go to **Project Settings → API** and copy:
   - **Project URL** → `VITE_SUPABASE_URL`
   - **anon public key** → `VITE_SUPABASE_ANON_KEY`

### Step 2: Run Database Migrations
Open **SQL Editor** in your Supabase Dashboard and execute each file in order:
1. `supabase/migrations/001_initial_schema.sql`
2. `supabase/migrations/002_rls_and_storage.sql`
3. `supabase/migrations/003_seed_data.sql`

### Step 3: Disable Public Signups
In Supabase Dashboard:
1. Go to **Authentication → Providers → Email**.
2. Turn **OFF** public user signups (**Allow new users to sign up**).

### Step 4: Create & Authorize Your Single Admin Account
1. Go to **Authentication → Users → Add user → Create new user**.
2. Enter your email (`shayanmughal3322@gmail.com`) and a strong password (10+ characters). Check **Auto Confirm User**.
3. Copy the newly created **User UID**.
4. Run this in the **SQL Editor**:
```sql
INSERT INTO public.admin_config (singleton, user_id, admin_email)
VALUES (true, 'PASTE-YOUR-USER-UUID-HERE', 'shayanmughal3322@gmail.com');
```
5. Add your deployed URL to **Authentication → URL Configuration** (`Site URL` and `Redirect URLs` such as `https://your-domain.vercel.app/reset-password`) so password resets work.

---

## Security Architecture

- **Strict single administrator:** `public.admin_config` uses a `singleton` primary key (`CHECK (singleton)`), guaranteeing at the PostgreSQL level that at most **one** admin account exists.
- **Database-enforced RLS:** Every single table has Row Level Security enabled. Public visitors can only `SELECT` published content (`is_published = true`). Draft projects and hidden items are invisible even via direct API calls.
- **Contact form privacy:** `public.contact_messages` allows validated public `INSERT` only (`status = 'unread'`, length checks, 60-second anti-spam trigger). Reading, updating, and deleting messages require `public.is_admin()`.
- **Storage hardening:** The `portfolio-media` bucket allows public reads for images, restricts uploads/deletions to `public.is_admin()`, caps files at 5 MB, and excludes SVG uploads to prevent stored XSS.
- **Zero exposed secrets:** Only `VITE_SUPABASE_ANON_KEY` is used client-side. Never put `SUPABASE_SERVICE_ROLE_KEY` or passwords in frontend code or GitHub.
- **Security headers:** `vercel.json` sets `X-Content-Type-Options`, `X-Frame-Options`, `Referrer-Policy`, `Permissions-Policy`, and `Strict-Transport-Security`.

---

## Database Backup & Recovery Guide

1. **Automated Backups:** Supabase Pro includes daily automated backups and Point-in-Time Recovery (PITR). On the Free tier, schedule manual exports periodically.
2. **Manual SQL Dump (via Supabase CLI):**
   ```bash
   npx supabase db dump --db-url "YOUR_POSTGRES_CONNECTION_STRING" -f backup-schema.sql
   npx supabase db dump --data-only --db-url "YOUR_POSTGRES_CONNECTION_STRING" -f backup-data.sql
   ```
3. **Media Backup:** Periodically download files from the `portfolio-media` bucket in **Supabase Dashboard → Storage**.
4. **Recovery:** Re-run migrations `001` → `002`, restore `backup-data.sql`, re-link your admin UID in `public.admin_config`, and re-upload any backed-up images.
5. **Security Note:** Never commit database backups containing `contact_messages` to a public GitHub repository.

---

## GitHub Upload & Vercel Deployment

### 1. Push to GitHub
Verify `.gitignore` excludes `.env`, `node_modules`, `dist`, and `Antigravity IDE/`.
```bash
git init
git add .
git commit -m "Initial commit: SHANO NEXORA AI portfolio and admin CMS"
git branch -M main
git remote add origin https://github.com/YOUR_USERNAME/shano-nexora-ai-portfolio.git
git push -u origin main
```

### 2. Deploy to Vercel
1. Go to [vercel.com](https://vercel.com) → **Add New → Project**.
2. Import your GitHub repository.
3. Framework preset: **Vite** (Build command: `npm run build`, Output directory: `dist`).
4. Add Environment Variables:
   - `VITE_SUPABASE_URL`
   - `VITE_SUPABASE_ANON_KEY`
   - `VITE_ADMIN_EMAIL`
5. Click **Deploy**.

### 3. Custom Domain & SEO
1. In Vercel → **Project Settings → Domains**, add your custom domain and configure DNS records shown by Vercel.
2. Update `public/robots.txt` and `public/sitemap.xml` with your real domain URL.
3. Update `Site URL` and `Redirect URLs` in **Supabase Auth → URL Configuration** to match your custom domain.

---

## Using the Admin Dashboard

1. Navigate to `/admin/login` (this route is intentionally not linked prominently in the public navbar so the public site stays clean).
2. Sign in with your authorized Supabase email and password.
3. Any edits you save immediately persist to PostgreSQL and refresh live on the public portfolio.
4. Draft projects (`Publish live` unchecked) remain hidden from public visitors until you toggle them published.
5. Always log out when using a shared device.

---

## License

Designed and developed by **Shayan Baig** for **SHANO NEXORA AI**.
