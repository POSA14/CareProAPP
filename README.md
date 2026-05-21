# CareNote Pro 🏥

**Secure · AI-Assisted · Supabase-Backed Care Documentation**
Beta v1.1 — Teesside University PhD Research · © 2026 Semiu

---

## 🚀 Run Locally

```bash
npm install
npm start          # opens http://localhost:3000
```

---

## 🔑 STEP 1 — Anthropic API Key

AI features (proofread, summaries, care plan drafting) require this.

1. Go to **console.anthropic.com** → **API Keys** → **Create Key**
2. Copy the key (starts with `sk-ant-...`)
3. Add to Vercel: **Settings → Environment Variables**
   - Name: `ANTHROPIC_API_KEY`  |  Value: your key
4. For local dev: add to `.env.local`:
   ```
   ANTHROPIC_API_KEY=sk-ant-your-key-here
   ```

---

## 🗄 STEP 2 — Supabase Setup

All resident data, shifts, and beta registrations are now persisted in Supabase.

### 2a — Create a Supabase project

1. Go to **app.supabase.com** → **New Project**
2. Note your **Project URL** and **anon public key** (under Settings → API)

### 2b — Run the SQL in the Supabase SQL Editor

Open **`supabase_schema.sql`** (in this repo root) and paste the whole file into
**Supabase Dashboard → SQL Editor → New Query → Run**.

It creates four tables:

| Table | Purpose |
|-------|---------|
| `residents` | Resident records, notes, meds, CDs, care plan |
| `shifts` | Staff rota |
| `beta_registrations` | Login-screen "Register to Review" submissions |
| `feedback` | In-app feedback from Settings → "💬 Share Feedback" |

RLS is enabled — the public can **submit** to `beta_registrations` and
`feedback`, but only you (using the Supabase Dashboard / service role key) can
read the rows.

### 2c — Export submissions as CSV

When you want to download what people have submitted:

- **Dashboard → Table Editor → `beta_registrations`** (or `feedback`)
  → top-right `•••` menu → **Export data → Export table as CSV**.
- Or run a query in **SQL Editor** and click **Download CSV** on the result:
  ```sql
  SELECT * FROM feedback           ORDER BY created_at DESC;
  SELECT * FROM beta_registrations ORDER BY created_at DESC;
  ```

### 2d — Add env vars

**Vercel** → Settings → Environment Variables:

| Name | Value |
|------|-------|
| `REACT_APP_SUPABASE_URL` | `https://your-project-ref.supabase.co` |
| `REACT_APP_SUPABASE_ANON_KEY` | your anon public key |

**Local** `.env.local`:
```
REACT_APP_SUPABASE_URL=https://your-project-ref.supabase.co
REACT_APP_SUPABASE_ANON_KEY=your-anon-public-key
ANTHROPIC_API_KEY=sk-ant-your-key-here
```

---

## 🏗 Deploy to Vercel

```bash
git add .
git commit -m "Add Supabase integration"
git push
```

Vercel auto-deploys on every push to master.

---

## 📂 Project Structure

```
carenote/
├── api/
│   └── claude.js              ← Secure Claude AI proxy (Vercel serverless)
├── public/
│   └── index.html
├── src/
│   ├── App.js                 ← Complete app + Supabase integration
│   ├── index.js
│   └── supabaseClient.js      ← Supabase client init (NEW)
├── .env.local.example         ← Template for local env vars (NEW)
├── package.json               ← Now includes @supabase/supabase-js
├── vercel.json
└── .gitignore
```

---

## How data flows

```
Browser ─── /api/claude (Vercel fn) ─── Anthropic API   (AI features)
Browser ─── Supabase JS SDK        ─── Supabase (PostgreSQL)   (data)
```

- **First login**: if the Supabase `residents` and `shifts` tables are empty,
  the app auto-seeds them with the 3 demo residents and 5 demo shifts.
- **All subsequent changes** (notes, meds, care plans, shifts, beta registrations)
  are persisted to Supabase in real time.
- The Anthropic API key and Supabase keys never leave their respective environments.

---

## Demo Login Accounts

| Email | Password | Role |
|-------|----------|------|
| maria@carenote.demo | Care2026! | Senior Support Worker |
| tom@carenote.demo | Care2026! | Support Worker |
| sarah@carenote.demo | Care2026! | Registered Manager |
| priya@carenote.demo | Care2026! | Support Worker |

---

## What changed in v1.1

- ✅ `@supabase/supabase-js` added as dependency
- ✅ `src/supabaseClient.js` — Supabase client singleton
- ✅ Supabase helper functions: `fetchResidents`, `saveResident`, `fetchShifts`,
     `upsertShift`, `deleteShiftById`, `saveBetaRegistration`
- ✅ Data seeded from Supabase on login; auto-seeds demo data on first run
- ✅ All resident mutations (notes, meds, CDs, care plan) persisted to Supabase
- ✅ Shift add / toggle / delete persisted to Supabase
- ✅ Beta reviewer registrations saved to `beta_registrations` table
- ✅ Loading screen shown while Supabase data is being fetched
- ✅ Settings screen shows database info (Supabase / PostgreSQL)
- ✅ Sign out clears local state cleanly

---

*All resident data is fictional. © 2026 Semiu — Teesside University PhD Research*
