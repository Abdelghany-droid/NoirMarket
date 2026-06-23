# Supabase Setup Guide

Your app cannot work until Supabase is configured. Follow these steps:

## 1. Create a Supabase project

1. Go to [https://supabase.com](https://supabase.com) and sign in
2. Click **New Project**
3. Wait for the project to finish provisioning

## 2. Run the database schema

1. Open your project in Supabase
2. Go to **SQL Editor**
3. Copy the entire contents of `supabase/schema.sql` from this project
4. Paste and click **Run**

This creates the `products`, `cart`, and `orders` tables and adds sample products.

## 3. Enable email authentication

1. Go to **Authentication → Providers → Email**
2. Turn **Enable Email provider** ON
3. For local development, turn **Confirm email** OFF (optional)

## 4. Copy your API keys

Go to **Project Settings → API** and copy:

| Key | Example shape |
|-----|---------------|
| Project URL | `https://abcdefgh.supabase.co` |
| anon public | `eyJhbGciOiJIUzI1NiIs...` |
| service_role | `eyJhbGciOiJIUzI1NiIs...` |

## 5. Update backend/.env

Open `backend/.env` and replace the placeholder values:

```env
PORT=3000
NODE_ENV=development

SUPABASE_URL=https://YOUR_PROJECT_ID.supabase.co
SUPABASE_SERVICE_ROLE_KEY=paste-your-service-role-key-here
SUPABASE_ANON_KEY=paste-your-anon-key-here
```

**Important:** Use your real values — not `placeholder` or `your-project`.

## 6. Restart the server

```powershell
# Stop the current server (Ctrl+C), then:
npm start
```

## 7. Verify

Open [http://localhost:3000](http://localhost:3000)

- Products should load on the home page
- Register and login should work
- Cart and checkout should work after login

## Troubleshooting

| Error | Fix |
|-------|-----|
| `ERR_NAME_NOT_RESOLVED` | `SUPABASE_URL` is wrong or still a placeholder |
| `Failed to fetch` on login | Same — check `.env` and restart server |
| `fetch failed` on /products | Wrong `SUPABASE_SERVICE_ROLE_KEY` or schema not run |
| Server won't start | Read the error — it will tell you which env var is invalid |
