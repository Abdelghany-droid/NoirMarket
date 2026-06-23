const express = require('express');
const { env } = require('../config/env');
const demoStore = require('../services/demo-store');
const { createUserToken } = require('../services/demo-auth');
const { requireAuth } = require('../middleware/auth');

const router = express.Router();

router.post('/register', (req, res, next) => {
  if (!env.DEMO_MODE) {
    return res.status(404).json({ error: 'Use Supabase Auth in production mode' });
  }

  try {
    const { email, password } = req.body;

    if (!email?.trim() || !password) {
      return res.status(400).json({ error: 'Email and password are required' });
    }

    if (password.length < 6) {
      return res.status(400).json({ error: 'Password must be at least 6 characters' });
    }

    const user = demoStore.registerUser(email, password);
    const token = createUserToken(user);

    res.status(user.updated ? 200 : 201).json({
      user: { id: user.id, email: user.email },
      token,
      message: user.updated
        ? 'Password updated successfully'
        : 'Account created successfully',
    });
  } catch (err) {
    next(err);
  }
});

router.post('/login', (req, res, next) => {
  if (!env.DEMO_MODE) {
    return res.status(404).json({ error: 'Use Supabase Auth in production mode' });
  }

  try {
    const { email, password } = req.body;

    if (!email?.trim() || !password) {
      return res.status(400).json({ error: 'Email and password are required' });
    }

    const user = demoStore.loginUser(email, password);
    const token = createUserToken(user);

    res.json({ user, token });
  } catch (err) {
    if (err.code) {
      return res.status(err.status || 401).json({ error: err.message, code: err.code });
    }
    next(err);
  }
});

router.get('/session', requireAuth, (req, res, next) => {
  if (!env.DEMO_MODE) {
    return res.status(404).json({ error: 'Use Supabase Auth in production mode' });
  }

  try {
    const user = demoStore.getUserById(req.user.id);
    if (!user) {
      return res.status(401).json({ error: 'User not found' });
    }

    const token = createUserToken(user);
    res.json({ user, token });
  } catch (err) {
    next(err);
  }
});

module.exports = router;