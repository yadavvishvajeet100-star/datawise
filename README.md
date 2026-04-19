# DataWise — AI-Powered Data Analyst SaaS

A production-ready SaaS dashboard where users upload CSVs, ask questions in plain English, and get AI-generated charts and insights.

---

## ✨ Features

- **Auth** — Login/signup UI with localStorage session
- **Dashboard** — Stats overview, data preview, column type detection
- **CSV Upload** — Drag-and-drop with PapaParse, column analysis, preview
- **AI Query** — Natural language → structured JSON → chart + insight
- **Smart Fallback** — Works without an OpenAI API key using a local parser
- **Charts** — Dynamic bar, line, and pie charts via Recharts
- **Insights** — Auto-generated text summaries (trends, leaders, % changes)
- **Toast notifications** — Success/error feedback
- **Responsive** — Mobile + desktop layout

---

## 🚀 Quick Start

### 1. Clone / create project

```bash
npx create-next-app@14 datawise --typescript --tailwind --app --no-src-dir --eslint
cd datawise
```

### 2. Install dependencies

```bash
npm install recharts papaparse openai lucide-react clsx
npm install -D @types/papaparse
```

### 3. Copy project files

Copy all files from this repository into your project, replacing the defaults.

### 4. Configure environment (optional)

```bash
cp .env.example .env.local
```

Edit `.env.local`:
```env
OPENAI_API_KEY=sk-your-key-here
```

> **The app works without an API key.** A smart local parser handles queries like "top 5 products", "monthly trend", "distribution by region" — great for demos.

### 5. Run

```bash
npm run dev
```

Open [http://localhost:3000](http://localhost:3000) and sign in with any email/password.

---

## 📁 File Structure

```
datawise/
├── app/
│   ├── globals.css                  ← Design system (dark theme, fonts, tokens)
│   ├── layout.tsx                   ← Root layout
│   ├── loading.tsx                  ← Global loading spinner
│   ├── error.tsx                    ← Global error boundary
│   ├── not-found.tsx                ← 404 page
│   ├── page.tsx                     ← Login / Signup
│   ├── dashboard/
│   │   ├── layout.tsx               ← Sidebar + auth guard + providers
│   │   ├── loading.tsx              ← Dashboard skeleton
│   │   ├── page.tsx                 ← Dashboard overview
│   │   ├── upload/
│   │   │   └── page.tsx             ← CSV upload + preview
│   │   └── insights/
│   │       └── page.tsx             ← AI query + charts
│   └── api/
│       └── analyze/
│           └── route.ts             ← OpenAI API route + local fallback
├── components/
│   ├── AppContext.tsx                ← Global state (CSV data, analyses)
│   ├── DynamicChart.tsx             ← Recharts bar/line/pie renderer
│   ├── StatCard.tsx                 ← Reusable stat card
│   ├── EmptyState.tsx               ← Reusable empty state
│   └── Toast.tsx                    ← Toast notification system
├── lib/
│   └── dataProcessing.ts            ← filterData, groupBy, sum, avg, sort, processQuery
├── .env.example
├── next.config.mjs
├── tailwind.config.js
├── tsconfig.json
└── package.json
```

---

## 🤖 AI Query Flow

```
User types: "Top 5 products by sales"
          ↓
POST /api/analyze  { query, headers, sampleData }
          ↓
OpenAI gpt-4o-mini (or local fallback parser)
          ↓
Structured JSON: { operation: "top", column: "product", metric: "sales", limit: 5, chartType: "bar" }
          ↓
processQuery(csvData, structured)  →  { chartData, insight, columns }
          ↓
DynamicChart renders bar chart + insight text displayed
```

---

## 📊 Supported Query Types

| Query example | Operation | Chart |
|---|---|---|
| "Top 5 products by sales" | `top` | Bar |
| "Bottom 3 regions" | `bottom` | Bar |
| "Monthly sales trend" | `trend` | Line |
| "Sales distribution by category" | `distribution` | Pie |
| "Average revenue by region" | `average` | Bar |
| "Total sales by product" | `sum` | Bar |
| "Compare regions" | `compare` | Bar |

---

## 🎨 Design System

- **Theme**: Dark luxury (near-black backgrounds, gold accents)
- **Fonts**: Instrument Serif (display) + DM Sans (body) + DM Mono (code/tags)
- **Colors**: `--accent` gold, `--jade` green for success, `--rose` for errors
- **Effects**: Subtle noise texture, gradient orbs, shimmer skeletons

---

## ☁️ Deploy to Vercel

```bash
# Install Vercel CLI
npm i -g vercel

# Deploy
vercel

# Set environment variable in Vercel dashboard:
# OPENAI_API_KEY = sk-your-key-here
```

Or connect your GitHub repo to Vercel for automatic deployments.

---

## 🔧 Customization

### Add more chart types
Edit `DynamicChart.tsx` and add cases for `area`, `scatter`, etc. using Recharts components.

### Change AI model
In `app/api/analyze/route.ts`, change `"gpt-4o-mini"` to `"gpt-4o"` for better accuracy.

### Add real authentication
Replace the localStorage session with [NextAuth.js](https://next-auth.js.org/) or [Clerk](https://clerk.com/).

### Add data persistence
Replace React state with a database (Supabase, PlanetScale) to save analyses across sessions.

---

## 📦 Tech Stack

| Layer | Technology |
|---|---|
| Framework | Next.js 14 (App Router) |
| UI | React 18 + Tailwind CSS |
| Charts | Recharts |
| CSV Parsing | PapaParse |
| AI | OpenAI gpt-4o-mini |
| Icons | Lucide React |
| Deployment | Vercel |

---

## 📝 License

MIT — free to use for personal and commercial projects.
