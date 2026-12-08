# TAXLA — Frontend Application

**Product:** TAXLA Statutory Workflow Execution Platform  
**Tech Stack:** React 19 + TypeScript + Vite + React Router + TanStack Query

---

## Directory Structure

```text
src/
├── app/                  # Application composition (App, router, navigation, layouts, providers)
├── components/           # Modular design system (ui, forms, layout, feedback, common)
├── modules/              # Domain feature modules (auth, msme, gst, crm, dashboard, applications, etc.)
│   └── <module>/
│       ├── pages/        # Screen-level components
│       ├── components/   # Module-private UI
│       ├── services/     # API fetch calls & TanStack Query hooks
│       ├── hooks/        # Stateful module logic
│       ├── types/        # TypeScript interfaces
│       ├── constants/    # Status maps, routes, enums
│       └── index.ts      # Public module exports
├── services/             # Transport layer (api-client, interceptors, endpoints)
├── hooks/                # Cross-cutting custom hooks
├── context/              # Global state contexts (AuthContext, etc.)
├── types/                # Global common types & API contracts
├── utils/                # Pure formatters & validators
├── constants/            # Statutory validation regex (PAN, GSTIN, Aadhaar)
├── configs/               # Feature flags (features.ts)
└── styles/               # global.css & components.css
```

---

## Setup & Running

1. **Install dependencies:**
   ```bash
   npm install
   ```

2. **Configure environment:**
   ```bash
   cp .env.example .env
   ```

3. **Start development server:**
   ```bash
   npm run dev
   ```

4. **Build for production:**
   ```bash
   npm run build
   ```

5. **Linting:**
   ```bash
   npm run lint
   ```

