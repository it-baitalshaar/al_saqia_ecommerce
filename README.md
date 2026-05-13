# Ecommerce Template

A complete, customizable ecommerce template built with Next.js 16, TypeScript, and Stripe. Clone it, swap the config, deploy your own store.

## Features

- **Product catalog** — browsing, category filtering, variant selection, image gallery
- **Shopping cart** — guest (localStorage) + authenticated (database), merge on login
- **Checkout** — shipping method selection (delivery/pickup), address form, Stripe Checkout Sessions
- **User accounts** — profile editing, order history with status timeline, saved addresses
- **Admin panel** — dashboard, product CRUD with variants/images, order management with status transitions, shipping methods, store settings
- **Pluggable image upload** — local storage, with adapters for Vercel Blob, Cloudinary, S3
- **Customizable** — swap `site.config.json` to rebrand (name, colors, contact, socials)

## Tech Stack

| Layer | Technology |
|---|---|
| Framework | Next.js 16 (App Router) |
| Language | TypeScript (strict mode) |
| Database | PostgreSQL + Prisma ORM |
| Auth | NextAuth.js (credentials + JWT) |
| Payments | Stripe Checkout Sessions |
| Styling | Tailwind CSS v4 + shadcn/ui |
| Validation | Zod v4 |
| Testing | Vitest + React Testing Library |

## Prerequisites

- Node.js 18+
- PostgreSQL (or Docker)
- Stripe account (test keys)
- pnpm

## Quick Start

```bash
# Clone the template
git clone <repo-url> my-store
cd my-store

# Install dependencies
pnpm install

# Start PostgreSQL (via Docker)
docker compose up -d

# Set up environment variables
cp .env.example .env
# Edit .env with your database URL, Stripe keys, and NextAuth secret

# Run database migrations
pnpm exec prisma migrate dev

# Seed demo data
pnpm db:seed

# Start development server
pnpm dev
```

Visit `http://localhost:3000` to see your store.

### Demo Accounts

| Role | Email | Password |
|---|---|---|
| Admin | admin@example.com | admin123 |

## Customization

### Branding

Edit `site.config.json` to change:
- Store name, description, logo
- Theme colors (primary, accent)
- Contact info (email, phone)
- Social links (Twitter, Instagram, Facebook, TikTok)

### Tailwind Theme

Edit CSS variables in `src/app/globals.css` to customize colors, radius, and other design tokens.

### Store Settings (Runtime)

Via the admin panel (`/admin/settings`):
- Enable/disable tax + set rate
- Change order number prefix
- Set minimum order amount

### Image Storage

Set `UPLOAD_PROVIDER` in `.env`:
- `local` (default) — saves to `public/uploads/`
- `vercel-blob` — Vercel Blob storage
- `cloudinary` — Cloudinary CDN
- `s3` — AWS S3

## Project Structure

```
src/
├── app/              # Pages and API routes
│   ├── (auth)/       # Login, register
│   ├── account/      # User account pages
│   ├── admin/        # Admin panel
│   ├── api/          # API routes
│   ├── cart/         # Shopping cart
│   ├── checkout/     # Checkout flow
│   └── products/     # Product listing and detail
├── components/       # UI components
│   ├── ui/           # shadcn/ui (do not modify)
│   ├── layout/       # Header, Footer, Sidebar, Container
│   ├── products/     # Product-related components
│   ├── cart/         # Cart components
│   ├── checkout/     # Checkout components
│   ├── auth/         # Login, Register forms
│   ├── account/      # Account components
│   ├── admin/        # Admin panel components
│   └── providers/    # AuthProvider, CartProvider
├── hooks/            # Custom React hooks
├── lib/              # Utilities, clients, config
├── types/            # TypeScript type definitions
└── validators/       # Zod schemas
```

## Scripts

| Command | Description |
|---|---|
| `pnpm dev` | Start development server |
| `pnpm build` | Production build |
| `pnpm test` | Run tests (watch mode) |
| `pnpm test:run` | Run tests (single run) |
| `pnpm db:seed` | Seed database with demo data |
| `pnpm lint` | Run ESLint |

## Deployment

### Vercel

1. Push to GitHub
2. Import in Vercel
3. Set environment variables (DATABASE_URL, STRIPE keys, NEXTAUTH_SECRET)
4. Deploy

### Stripe Webhook

For production, set up a Stripe webhook endpoint pointing to `/api/webhooks/stripe` and configure `STRIPE_WEBHOOK_SECRET`.

For local development: `stripe listen --forward-to localhost:3000/api/webhooks/stripe`

## License

MIT
