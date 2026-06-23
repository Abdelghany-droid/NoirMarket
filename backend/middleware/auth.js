const { env } = require('../config/env');
const { createClient } = require('@supabase/supabase-js');
const { verifyToken } = require('../services/demo-auth');
const demoStore = require('../services/demo-store');

let supabaseAuth = null;

function getSupabaseAuth() {
  if (!supabaseAuth && !env.DEMO_MODE) {
    supabaseAuth = createClient(env.SUPABASE_URL, env.SUPABASE_ANON_KEY, {
      auth: { autoRefreshToken: false, persistSession: false },
    });
  }
  return supabaseAuth;
}

async function requireAuth(req, res, next) {
  try {
    const authHeader = req.headers.authorization;

    if (!authHeader || !authHeader.startsWith('Bearer ')) {
      return res.status(401).json({ error: 'Authentication required' });
    }

    const token = authHeader.split(' ')[1];

    if (env.DEMO_MODE) {
      const payload = verifyToken(token);
      if (!payload) {
        return res.status(401).json({ error: 'Invalid or expired token' });
      }
      req.user = { id: payload.id, email: payload.email };
      return next();
    }

    const { data, error } = await getSupabaseAuth().auth.getUser(token);

    if (error || !data.user) {
      return res.status(401).json({ error: 'Invalid or expired token' });
    }

    req.user = data.user;
    next();
  } catch (err) {
    next(err);
  }
}

module.exports = { requireAuth };
