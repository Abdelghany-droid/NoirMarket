@echo off
echo.
echo ============================================
echo   AURUM - Supabase Configuration Required
echo ============================================
echo.
echo Your backend/.env still has placeholder values.
echo The server cannot run until you add real Supabase keys.
echo.
echo STEPS:
echo   1. Create a free project at https://supabase.com
echo   2. SQL Editor - run the file: supabase\schema.sql
echo   3. Authentication - Providers - Email - enable it
echo   4. Project Settings - API - copy these 3 values:
echo        - Project URL
echo        - anon public key
echo        - service_role key
echo   5. Paste them into backend\.env (opening now...)
echo   6. Save the file and run: npm start
echo.
echo Full guide: SUPABASE_SETUP.md
echo.
notepad "%~dp0..\backend\.env"
pause
