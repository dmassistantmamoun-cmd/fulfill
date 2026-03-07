# AEM Ops Console

Internal operations management system for **AEM Fulfill** — a China-based fulfillment company specialized in fashion dropshipping and fashion ecommerce fulfillment.

This tool provides visibility and control over operational issues and financial discrepancies. It acts as an internal management layer on top of the existing DSFulfill ERP/WMS/OMS.

## Modules

### Anomaly Tracker
Track and manage operational issues across fulfillment operations:
- Order anomalies, supplier issues, shipping problems, inventory discrepancies
- Severity levels, status tracking, owner assignment
- Notes and resolution workflow

### Finance Discrepancy Tracker
Track financial inconsistencies and margin leakage:
- Supplier overcharges, shipping cost mismatches, billing errors
- Expected vs actual cost comparison with variance calculation
- Recovery tracking and status workflow

## Tech Stack

- **Framework**: Next.js 16 (App Router) with TypeScript
- **Styling**: Tailwind CSS 4
- **Database**: PostgreSQL
- **ORM**: Prisma 7
- **Icons**: Lucide React

## Getting Started

### Prerequisites

- Node.js 20+
- PostgreSQL 16+

### Setup

1. Clone the repository and install dependencies:

```bash
cd aem-ops-console
npm install
```

2. Configure database connection in `.env`:

```
DATABASE_URL="postgresql://USER:PASSWORD@localhost:5432/aem_ops_console?schema=public"
```

3. Run database migrations:

```bash
npx prisma migrate dev
```

4. Generate the Prisma client:

```bash
npx prisma generate
```

5. Seed the database with mock data:

```bash
npm run db:seed
```

6. Start the development server:

```bash
npm run dev
```

Open [http://localhost:3000](http://localhost:3000) in your browser.

## Project Structure

```
src/
  app/
    dashboard/        # Operations overview with KPI cards
    anomalies/        # Anomaly list, detail, and creation
    finance/          # Finance discrepancy list, detail, and creation
    settings/         # System info, team members, configuration
    api/              # REST API endpoints
  components/
    layout/           # Sidebar, Header, AppShell
    ui/               # KPI cards, DataTable, StatusBadge, FilterBar
  lib/                # Prisma client, constants, utilities
  generated/          # Auto-generated Prisma client (gitignored)
prisma/
  schema.prisma       # Database schema
  seed.ts             # Mock data seeder
  migrations/         # Database migrations
```

## Available Scripts

| Command | Description |
|---------|-------------|
| `npm run dev` | Start development server |
| `npm run build` | Build for production |
| `npm run start` | Start production server |
| `npm run db:migrate` | Run Prisma migrations |
| `npm run db:seed` | Seed database with mock data |
| `npm run db:reset` | Reset and reseed database |
| `npm run lint` | Run ESLint |
