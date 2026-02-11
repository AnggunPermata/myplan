# MyPlan - Planning & Reward Tracker

Aplikasi web untuk membuat plan/goal, melacak progress setiap task/poin, dan mengatur reward berdasarkan pencapaian.

## Stack

- **Framework**: Next.js 15 (App Router) + TypeScript
- **Styling**: Tailwind CSS
- **Database**: PostgreSQL (Supabase)
- **ORM**: Prisma
- **Auth**: NextAuth.js (Credentials + Google OAuth)
- **Email**: Resend (optional)
- **Hosting**: Vercel (free tier)
- **Cron**: Vercel Cron

## Fitur

- CRUD Plan & Task (number/checkbox/percent target types)
- Progress tracking: per-task + weighted average total plan
- Reward system: threshold-based + schedule-based (daily, weekly, monthly, dll)
- Notifikasi in-app + email reminder harian
- Login/Register + Google OAuth
- Mobile responsive

## Struktur Folder

```
myplan/
├── prisma/
│   ├── schema.prisma          # Database schema
│   └── seed.ts                # Seed data
├── src/
│   ├── app/
│   │   ├── page.tsx           # Landing page
│   │   ├── layout.tsx         # Root layout
│   │   ├── globals.css
│   │   ├── auth/
│   │   │   ├── login/page.tsx
│   │   │   └── register/page.tsx
│   │   ├── dashboard/
│   │   │   ├── layout.tsx     # Auth-protected layout
│   │   │   ├── page.tsx       # Plan list
│   │   │   ├── plans/[id]/page.tsx  # Plan detail + tasks + rewards
│   │   │   ├── notifications/page.tsx
│   │   │   └── settings/page.tsx
│   │   └── api/
│   │       ├── auth/
│   │       │   ├── [...nextauth]/route.ts
│   │       │   └── register/route.ts
│   │       ├── plans/
│   │       │   ├── route.ts          # GET list, POST create
│   │       │   └── [id]/
│   │       │       ├── route.ts      # GET/PATCH/DELETE plan
│   │       │       ├── tasks/
│   │       │       │   ├── route.ts  # GET/POST tasks
│   │       │       │   └── [taskId]/
│   │       │       │       ├── route.ts           # PATCH/DELETE task
│   │       │       │       └── progress/route.ts  # PATCH progress
│   │       │       └── rewards/
│   │       │           ├── route.ts       # GET/POST rewards
│   │       │           └── [rewardId]/route.ts  # PATCH/DELETE reward
│   │       ├── notifications/
│   │       │   ├── route.ts           # GET notifications
│   │       │   └── [id]/read/route.ts # PATCH mark read
│   │       ├── settings/reminder/route.ts  # GET/PATCH reminder settings
│   │       └── cron/daily-reminder/route.ts # GET (cron endpoint)
│   ├── components/
│   │   ├── providers.tsx
│   │   ├── ui/
│   │   │   ├── progress-bar.tsx
│   │   │   └── modal.tsx
│   │   ├── dashboard/navbar.tsx
│   │   └── plans/
│   │       ├── task-section.tsx
│   │       └── reward-section.tsx
│   ├── lib/
│   │   ├── prisma.ts
│   │   ├── auth.ts
│   │   ├── session.ts
│   │   ├── validations.ts
│   │   ├── progress.ts
│   │   └── utils.ts
│   ├── types/next-auth.d.ts
│   └── middleware.ts
├── .env.example
├── vercel.json
├── package.json
└── tsconfig.json
```

## Setup Lokal

### 1. Clone & Install

```bash
git clone <repo-url>
cd myplan
npm install
```

### 2. Setup Database (Supabase)

1. Buat project di [supabase.com](https://supabase.com)
2. Pergi ke **Settings > Database**
3. Copy connection string (Transaction pooler untuk `DATABASE_URL`, Session pooler untuk `DIRECT_URL`)

### 3. Setup Environment Variables

```bash
cp .env.example .env
```

Isi semua value di `.env`:

| Variable | Keterangan |
|---|---|
| `DATABASE_URL` | Supabase connection string (pooler/transaction mode, port 6543) |
| `DIRECT_URL` | Supabase direct connection (session mode, port 5432) |
| `NEXTAUTH_URL` | `http://localhost:3000` (local) atau URL deploy |
| `NEXTAUTH_SECRET` | Random string 32+ karakter. Generate: `openssl rand -base64 32` |
| `GOOGLE_CLIENT_ID` | Dari Google Cloud Console |
| `GOOGLE_CLIENT_SECRET` | Dari Google Cloud Console |
| `RESEND_API_KEY` | (Optional) Dari [resend.com](https://resend.com) |
| `EMAIL_FROM` | (Optional) Sender email |
| `CRON_SECRET` | Random string untuk proteksi cron endpoint |

### 4. Setup Google OAuth

1. Buka [Google Cloud Console](https://console.cloud.google.com/)
2. Create project atau pilih existing
3. **APIs & Services > OAuth consent screen** - setup
4. **APIs & Services > Credentials > Create Credentials > OAuth 2.0 Client IDs**
5. Application type: **Web application**
6. Authorized redirect URIs:
   - Local: `http://localhost:3000/api/auth/callback/google`
   - Production: `https://your-app.vercel.app/api/auth/callback/google`
7. Copy Client ID dan Client Secret ke `.env`

### 5. Migrate Database & Run

```bash
npx prisma migrate dev --name init
npm run db:seed   # optional: seed demo data
npm run dev
```

Buka `http://localhost:3000`

## Deploy ke Vercel (GRATIS)

### Langkah Deploy

1. **Push ke GitHub**
   ```bash
   git init
   git add .
   git commit -m "Initial commit"
   git remote add origin <your-github-repo>
   git push -u origin main
   ```

2. **Import di Vercel**
   - Buka [vercel.com](https://vercel.com) dan login dengan GitHub
   - Click **Add New > Project**
   - Import repository GitHub
   - Framework: **Next.js** (auto-detected)

3. **Set Environment Variables di Vercel**
   - Di halaman project settings, masukkan semua env vars dari `.env.example`
   - `NEXTAUTH_URL` = `https://your-app.vercel.app`
   - Pastikan `DATABASE_URL` dan `DIRECT_URL` dari Supabase sudah benar

4. **Deploy**
   - Klik Deploy. Vercel akan otomatis:
     - `npm install`
     - `prisma generate` (via postinstall)
     - `next build`

5. **Push Database Schema**
   ```bash
   # Jalankan sekali dari lokal:
   npx prisma db push
   ```
   Atau set build command di Vercel: `prisma db push && next build`

6. **Vercel Cron** otomatis aktif dari `vercel.json`:
   ```json
   { "crons": [{ "path": "/api/cron/daily-reminder", "schedule": "0 0 * * *" }] }
   ```
   Cron berjalan setiap hari pukul 00:00 UTC. Endpoint dilindungi oleh `CRON_SECRET`.

7. **Update Google OAuth redirect URI**
   - Tambahkan `https://your-app.vercel.app/api/auth/callback/google` di Google Console

### URL Production

Setelah deploy, app tersedia di:
- `https://your-project.vercel.app` (stabil, permanent)
- Custom domain bisa ditambahkan di Vercel dashboard

## Alternatif: GitHub Actions Cron (jika tidak pakai Vercel Cron)

Buat file `.github/workflows/daily-reminder.yml`:

```yaml
name: Daily Reminder
on:
  schedule:
    - cron: '0 1 * * *'  # 01:00 UTC = 08:00 WIB
  workflow_dispatch:

jobs:
  reminder:
    runs-on: ubuntu-latest
    steps:
      - name: Trigger daily reminder
        run: |
          curl -X GET "${{ secrets.APP_URL }}/api/cron/daily-reminder" \
            -H "Authorization: Bearer ${{ secrets.CRON_SECRET }}"
```

Set `APP_URL` dan `CRON_SECRET` di GitHub repo > Settings > Secrets.

## Perhitungan Progress

### Per Task
| Tipe | Formula |
|---|---|
| Checkbox | 0% atau 100% |
| Number | min(current/target, 1) × 100 |
| Percent | currentValue langsung (0-100) |

### Total Plan (Weighted Average)
```
progress = Σ(progress_task × weight) / Σ(weight)
```

## Reward System

| Schedule Type | Trigger |
|---|---|
| `ON_THRESHOLD` | Sekali saat plan melewati threshold % (tidak double trigger) |
| `DAILY` | Setiap hari (cron) |
| `EVERY_N_DAYS` | Setiap N hari |
| `WEEKLY` | Hari tertentu setiap minggu |
| `MONTHLY` | Tanggal tertentu setiap bulan |
| `YEARLY` | Tanggal+bulan tertentu setiap tahun |
| `MULTI_YEAR` | Setiap N tahun |

## Checklist Testing Manual

### Auth
- [ ] Register dengan email + password baru
- [ ] Register dengan email yang sudah ada (harus gagal)
- [ ] Login dengan credentials yang benar
- [ ] Login dengan password salah (harus gagal)
- [ ] Login dengan Google OAuth
- [ ] Akses /dashboard tanpa login (redirect ke login)
- [ ] Logout

### Plan CRUD
- [ ] Buat plan baru
- [ ] Lihat list plan di dashboard
- [ ] Buka detail plan
- [ ] Edit plan (title, description, status, endDate)
- [ ] Hapus plan (dengan konfirmasi)

### Task CRUD & Progress
- [ ] Tambah task tipe NUMBER
- [ ] Tambah task tipe CHECKBOX
- [ ] Tambah task tipe PERCENT
- [ ] Edit task
- [ ] Hapus task
- [ ] Update progress NUMBER (input angka)
- [ ] Update progress CHECKBOX (centang/uncentang)
- [ ] Update progress PERCENT
- [ ] Coba melebihi target tanpa allowOverachieve (harus ditolak)
- [ ] Progress bar per task berubah sesuai input
- [ ] Progress total plan berubah (weighted average)

### Reward System
- [ ] Tambah reward ON_THRESHOLD
- [ ] Tambah reward DAILY / WEEKLY / MONTHLY
- [ ] Hapus reward
- [ ] Update progress hingga melewati threshold → notifikasi muncul
- [ ] Reward ON_THRESHOLD tidak double trigger

### Notifikasi
- [ ] Notifikasi muncul saat reward threshold tercapai
- [ ] Buka halaman notifikasi
- [ ] Tandai satu notifikasi dibaca
- [ ] Tandai semua dibaca
- [ ] Badge count di navbar berubah

### Settings
- [ ] Load pengaturan reminder
- [ ] Ubah timezone dan waktu reminder
- [ ] Toggle reminder on/off
- [ ] Simpan pengaturan

### Cron / Daily Reminder
- [ ] Hit endpoint `/api/cron/daily-reminder` manual (dengan Authorization header)
- [ ] Verifikasi notifikasi in-app tercipta
- [ ] (Optional) Verifikasi email terkirim via Resend

### Responsive
- [ ] Landing page tampil baik di mobile
- [ ] Dashboard dan plan detail responsive
- [ ] Navbar mobile menu berfungsi
