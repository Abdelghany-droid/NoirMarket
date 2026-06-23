const { env } = require('../config/env');

function getSupabase() {
  if (env.DEMO_MODE) return null;
  return require('../config/supabase');
}

module.exports = { getSupabase };
