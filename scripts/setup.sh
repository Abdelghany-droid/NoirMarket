#!/usr/bin/env bash
set -euo pipefail

echo "=== AURUM E-Commerce Setup ==="

if ! command -v node &> /dev/null; then
  echo "Error: Node.js is required (v18+). Install from https://nodejs.org"
  exit 1
fi

echo "Node version: $(node -v)"

if [ ! -f backend/.env ]; then
  cp backend/.env.example backend/.env
  echo "Created backend/.env from template."
  echo "IMPORTANT: Edit backend/.env with your Supabase credentials before starting."
else
  echo "backend/.env already exists."
fi

echo "Installing dependencies..."
cd backend && npm install

echo ""
echo "=== Setup Complete ==="
echo ""
echo "Next steps:"
echo "  1. Run supabase/schema.sql in your Supabase SQL Editor"
echo "  2. Edit backend/.env with your Supabase URL and keys"
echo "  3. Enable Email auth in Supabase Dashboard"
echo "  4. Start the server: npm start (from project root)"
echo "  5. Open http://localhost:3000"
echo ""
