require('dotenv').config();

const REQUIRED_VARS = [
  'SUPABASE_URL',
  'SUPABASE_SERVICE_ROLE_KEY',
  'SUPABASE_ANON_KEY',
];

const PLACEHOLDER_PATTERNS = [
  'your-project',
  'your_project',
  'placeholder',
  'example.com',
  'your-anon-key',
  'your-service-role-key',
  'placeholder-anon-key',
  'placeholder-service-role-key',
];

function isPlaceholder(value) {
  if (!value || !String(value).trim()) return true;
  const lower = String(value).toLowerCase();
  return PLACEHOLDER_PATTERNS.some((pattern) => lower.includes(pattern));
}

function hasValidSupabaseConfig() {
  return REQUIRED_VARS.every((key) => process.env[key]?.trim())
    && !isPlaceholder(process.env.SUPABASE_URL)
    && !isPlaceholder(process.env.SUPABASE_SERVICE_ROLE_KEY)
    && !isPlaceholder(process.env.SUPABASE_ANON_KEY);
}

function resolveDemoMode() {
  if (process.env.DEMO_MODE === 'true') return true;
  if (process.env.DEMO_MODE === 'false') return false;
  return (process.env.NODE_ENV || 'development') === 'development' && !hasValidSupabaseConfig();
}

const DEMO_MODE = resolveDemoMode();

function validateEnv() {
  if (DEMO_MODE && (process.env.NODE_ENV || 'development') === 'production') {
    throw new Error(
      'DEMO_MODE cannot be enabled in production.\n' +
      'Set DEMO_MODE=false and add real Supabase keys to backend/.env'
    );
  }

  if (DEMO_MODE) return;

  const errors = [];

  if (!hasValidSupabaseConfig()) {
    const missing = REQUIRED_VARS.filter((key) => !process.env[key]?.trim());
    if (missing.length) errors.push(`Missing: ${missing.join(', ')}`);
    if (process.env.SUPABASE_URL && isPlaceholder(process.env.SUPABASE_URL)) {
      errors.push('SUPABASE_URL is still a placeholder');
    }
    if (process.env.SUPABASE_SERVICE_ROLE_KEY && isPlaceholder(process.env.SUPABASE_SERVICE_ROLE_KEY)) {
      errors.push('SUPABASE_SERVICE_ROLE_KEY is still a placeholder');
    }
    if (process.env.SUPABASE_ANON_KEY && isPlaceholder(process.env.SUPABASE_ANON_KEY)) {
      errors.push('SUPABASE_ANON_KEY is still a placeholder');
    }
  }

  if (process.env.SUPABASE_URL?.trim()) {
    try {
      const url = new URL(process.env.SUPABASE_URL);
      if (!url.hostname.endsWith('.supabase.co')) {
        errors.push('SUPABASE_URL must be a valid https://xxxx.supabase.co URL');
      }
    } catch {
      errors.push('SUPABASE_URL is not a valid URL');
    }
  }

  if (errors.length > 0) {
    const envPath = require('path').join(__dirname, '..', '.env');
    throw new Error(
      'Supabase is not configured. Either:\n' +
      '  • Set DEMO_MODE=true in backend/.env for local demo (no Supabase needed)\n' +
      '  • Or add real Supabase keys to backend/.env\n\n' +
      errors.map((e) => `  • ${e}`).join('\n') +
      `\n\nEdit: ${envPath}`
    );
  }
}

const env = {
  NODE_ENV: process.env.NODE_ENV || 'development',
  PORT: parseInt(process.env.PORT, 10) || 3000,
  DEMO_MODE,
  DEMO_SECRET: process.env.DEMO_SECRET || 'aurum-local-demo-secret-change-in-production',
  SUPABASE_URL: process.env.SUPABASE_URL || '',
  SUPABASE_SERVICE_ROLE_KEY: process.env.SUPABASE_SERVICE_ROLE_KEY || '',
  SUPABASE_ANON_KEY: process.env.SUPABASE_ANON_KEY || '',
  CORS_ORIGIN: process.env.CORS_ORIGIN || '',
  RATE_LIMIT_WINDOW_MS: parseInt(process.env.RATE_LIMIT_WINDOW_MS, 10) || 15 * 60 * 1000,
  RATE_LIMIT_MAX: parseInt(process.env.RATE_LIMIT_MAX, 10) || 100,
};

module.exports = { validateEnv, env, isPlaceholder, hasValidSupabaseConfig };
