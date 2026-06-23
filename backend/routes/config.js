const express = require('express');
const { env } = require('../config/env');

const router = express.Router();

router.get('/', (req, res) => {
  res.json({
    demoMode: env.DEMO_MODE,
    supabaseUrl: env.DEMO_MODE ? null : env.SUPABASE_URL,
    supabaseAnonKey: env.DEMO_MODE ? null : env.SUPABASE_ANON_KEY,
    environment: env.NODE_ENV,
  });
});

module.exports = router;
