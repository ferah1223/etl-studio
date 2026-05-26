# ETL Studio

**Professional browser-based data analytics & ETL tool — upload, clean, transform, visualize, export.**

![ETL Studio](public/screenshot.png)

---

## Features

- **📤 Upload** — Drag & drop CSV, JSON, Excel, TSV files with instant preview
- **📊 Data Profiling** — Auto-detect column types, null counts, unique values, min/max/mean
- **🧹 Clean** — Handle missing values (drop/fill), remove duplicates, convert data types
- **🔄 Transform** — Filter, select columns, calculated columns, group by + aggregate, sort
- **📈 Visualize** — Interactive charts (Line, Bar, Scatter, Area, Pie) with Recharts
- **💾 Export** — Download as CSV, JSON, Excel — or copy to clipboard
- **⏪ Undo/Redo** — Full pipeline history with step-by-step undo support

---

## Tech Stack

| Category | Technology |
|----------|-----------|
| Framework | React 19 + TypeScript 5 |
| Build | Vite 6 |
| Styling | Tailwind CSS 4 |
| Charts | Recharts |
| Data Grid | TanStack Table |
| State | Zustand |
| File Parsing | PapaParse + SheetJS |
| Icons | Lucide React |
| Animation | Framer Motion |

---

## Design System

Dark-mode-first design inspired by Linear and modern SaaS dashboards.

| Token | Value | Usage |
|-------|-------|-------|
| `--bg-deep` | `#08090a` | Page background |
| `--bg-panel` | `#0f1011` | Sidebar, panels |
| `--bg-surface` | `#191a1b` | Cards, elevated surfaces |
| `--accent` | `#5e6ad2` | Brand indigo — CTAs, active states |
| `--text-primary` | `#f7f8f8` | Headings |
| `--text-secondary` | `#d0d6e0` | Body text |

**Fonts:** Inter (UI) + JetBrains Mono (data/code)

---

## Getting Started

```bash
# Clone
git clone https://github.com/ferah1223/etl-studio.git
cd etl-studio

# Install
npm install

# Dev
npm run dev

# Build
npm run build
```

---

## Architecture

```
src/
├── store/          Zustand state + data profiling
├── utils/          Parse CSV/JSON/Excel, export utilities
├── components/     Layout, DataTable (reusable)
├── pages/
│   ├── UploadPage    Drag & drop, file preview
│   ├── PreviewPage   Data table with column profiles
│   ├── CleanPage     Missing values, duplicates, type conversion
│   ├── TransformPage Filter, calculate, sort, group+aggregate
│   ├── VisualizePage Recharts interactive charts
│   └── ExportPage    CSV/JSON/Excel download
└── App.tsx         Router + layout shell
```

---

## License

MIT

---

*Powered by Xiaomi MiMo V2.5*
