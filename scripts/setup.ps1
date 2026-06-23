$ErrorActionPreference = "Stop"

Write-Host "=== AURUM E-Commerce Setup ===" -ForegroundColor Cyan

if (-not (Get-Command node -ErrorAction SilentlyContinue)) {
    Write-Host "Error: Node.js is required (v18+). Install from https://nodejs.org" -ForegroundColor Red
    exit 1
}

Write-Host "Node version: $(node -v)"

$envPath = Join-Path $PSScriptRoot "..\backend\.env"
$envExample = Join-Path $PSScriptRoot "..\backend\.env.example"

if (-not (Test-Path $envPath)) {
    Copy-Item $envExample $envPath
    Write-Host "Created backend/.env from template." -ForegroundColor Green
    Write-Host "IMPORTANT: Edit backend/.env with your Supabase credentials before starting." -ForegroundColor Yellow
} else {
    Write-Host "backend/.env already exists."
}

Write-Host "Installing dependencies..."
Push-Location (Join-Path $PSScriptRoot "..\backend")
npm install
Pop-Location

Write-Host ""
Write-Host "=== Setup Complete ===" -ForegroundColor Green
Write-Host ""
Write-Host "Next steps:"
Write-Host "  1. Run supabase/schema.sql in your Supabase SQL Editor"
Write-Host "  2. Edit backend/.env with your Supabase URL and keys"
Write-Host "  3. Enable Email auth in Supabase Dashboard"
Write-Host "  4. Start the server: npm start (from project root)"
Write-Host "  5. Open http://localhost:3000"
Write-Host ""
