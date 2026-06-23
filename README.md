# AURUM — Luxury E-Commerce

Production-ready full-stack e-commerce built with vanilla JavaScript, Node.js/Express, and Supabase.

## Tech Stack

| Layer | Technology |
|-------|-----------|
| Frontend | HTML, CSS, JavaScript (vanilla) |
| Backend | Node.js 18+, Express.js |
| Database | Supabase (PostgreSQL) |
| Auth | Supabase Auth |
| Deployment | Docker, PM2, GitHub Actions |

## Features

- User registration, login, logout (Supabase Auth)
- Product catalog with detail pages
- Per-user shopping cart (add, remove, quantity)
- Checkout with order creation and cart clearing
- Order history page
- JWT-protected API routes
- Dynamic frontend config (no hardcoded keys in client)
- Security headers (Helmet), rate limiting, CORS
- Health check with database connectivity
- Graceful shutdown, structured logging
- Docker & PM2 ready

## Quick Start (Local)

### Prerequisites

- Node.js 18+
- Supabase account ([supabase.com](https://supabase.com))

### 1. Run setup script

**Windows (PowerShell):**
```powershell
.\scripts\setup.ps1
```

**Mac/Linux:**
```bash
chmod +x scripts/setup.sh && ./scripts/setup.sh
```

### 2. Configure Supabase

1. Create a project at [supabase.com](https://supabase.com)
2. Open **SQL Editor** → run `supabase/schema.sql`
3. Go to **Authentication → Providers → Email** → enable email
4. (Dev) Disable **Confirm email** for faster testing
5. Copy keys from **Project Settings → API**

### 3. Set environment variables

Edit `backend/.env`:

```env
PORT=3000
NODE_ENV=development
SUPABASE_URL=https://YOUR_PROJECT.supabase.co
SUPABASE_SERVICE_ROLE_KEY=your-service-role-key
SUPABASE_ANON_KEY=your-anon-key
```

> Frontend config is loaded automatically from `/api/config` — no separate frontend config file needed.

### 4. Start the server

```bash
npm start
```

Open **http://localhost:3000**

---

## Project Structure

```
├── backend/
│   ├── config/           # Environment & Supabase client
│   ├── middleware/       # Auth, security, validation, errors
│   ├── routes/           # API route handlers
│   ├── utils/            # Logger
│   └── server.js         # Express entry point
├── frontend/
│   ├── css/              # Gold + black theme
│   ├── js/               # Auth, API, bootstrap loader
│   └── *.html            # Application pages
├── supabase/
│   └── schema.sql        # Database schema + seed data
├── scripts/              # Setup scripts
├── Dockerfile            # Production container
├── docker-compose.yml    # Docker orchestration
└── ecosystem.config.js   # PM2 process manager
```

## API Endpoints

| Method | Endpoint | Auth | Description |
|--------|----------|------|-------------|
| GET | `/api/health` | No | Health check + DB status |
| GET | `/api/config` | No | Public frontend config |
| GET | `/products` | No | List all products |
| GET | `/products/:id` | No | Get single product |
| GET | `/cart/:userId` | Yes | Get user's cart |
| POST | `/cart/add` | Yes | Add item to cart |
| DELETE | `/cart/remove` | Yes | Remove item from cart |
| POST | `/order/create` | Yes | Place order & clear cart |
| GET | `/order/history` | Yes | User's order history |

Protected routes require `Authorization: Bearer <jwt>` header.

## Pages

| Page | URL | Auth Required |
|------|-----|---------------|
| Home | `/index.html` | No |
| Product Detail | `/product.html?id=...` | No |
| Login | `/login.html` | No |
| Register | `/register.html` | No |
| Cart | `/cart.html` | Yes |
| Checkout | `/checkout.html` | Yes |
| Orders | `/orders.html` | Yes |

---

## Production Deployment

### Option A: Docker

```bash
# Configure backend/.env first
docker compose up -d --build
```

App runs on port 3000 (configurable via `PORT` in `.env`).

### Option B: PM2

```bash
npm run install:backend
mkdir -p logs
NODE_ENV=production pm2 start ecosystem.config.js --env production
pm2 save
```

### Option C: Railway / Render / VPS

1. Set all environment variables from `backend/.env.example`
2. Set `NODE_ENV=production`
3. Set `CORS_ORIGIN` to your domain (e.g. `https://yourdomain.com`)
4. Run `npm start` from project root
5. Point your domain to the server

### Production Checklist

- [ ] Run `supabase/schema.sql` in production Supabase project
- [ ] Set real Supabase credentials in environment
- [ ] Set `NODE_ENV=production`
- [ ] Set `CORS_ORIGIN` to your allowed domain(s)
- [ ] Enable HTTPS (reverse proxy: Nginx, Caddy, or cloud provider)
- [ ] Enable email confirmation in Supabase for production
- [ ] Never expose `SUPABASE_SERVICE_ROLE_KEY` to the frontend
- [ ] Review Supabase RLS policies

---

## Environment Variables

| Variable | Required | Description |
|----------|----------|-------------|
| `PORT` | No | Server port (default: 3000) |
| `NODE_ENV` | No | `development` or `production` |
| `SUPABASE_URL` | Yes | Supabase project URL |
| `SUPABASE_SERVICE_ROLE_KEY` | Yes | Server-side Supabase key |
| `SUPABASE_ANON_KEY` | Yes | Public Supabase anon key |
| `CORS_ORIGIN` | No | Comma-separated allowed origins (production) |
| `RATE_LIMIT_WINDOW_MS` | No | Rate limit window (default: 15 min) |
| `RATE_LIMIT_MAX` | No | Max requests per window (default: 100) |

---

## Development

```bash
npm run dev    # Auto-restart on file changes
```

## License

MIT
