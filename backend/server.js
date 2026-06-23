const path = require('path');
const express = require('express');
const { validateEnv, env } = require('./config/env');
const logger = require('./utils/logger');
const { applySecurityMiddleware } = require('./middleware/security');
const { notFoundHandler, errorHandler } = require('./middleware/errorHandler');
const { getSupabase } = require('./services/supabase-client');

const productsRouter = require('./routes/products');
const cartRouter = require('./routes/cart');
const ordersRouter = require('./routes/orders');
const configRouter = require('./routes/config');
const authRouter = require('./routes/auth');

validateEnv();

const app = express();

app.set('trust proxy', 1);
applySecurityMiddleware(app);

app.use(express.json({ limit: '10kb' }));

app.use('/api/config', configRouter);

app.get('/api/health', async (req, res) => {
  if (env.DEMO_MODE) {
    return res.json({
      status: 'ok',
      database: 'demo',
      demoMode: true,
      environment: env.NODE_ENV,
      timestamp: new Date().toISOString(),
    });
  }

  try {
    const supabase = getSupabase();
    const { error } = await supabase.from('products').select('id').limit(1);
    res.json({
      status: error ? 'degraded' : 'ok',
      database: error ? 'disconnected' : 'connected',
      demoMode: false,
      environment: env.NODE_ENV,
      timestamp: new Date().toISOString(),
    });
  } catch {
    res.status(503).json({
      status: 'error',
      database: 'disconnected',
      timestamp: new Date().toISOString(),
    });
  }
});

app.use('/auth', authRouter);
app.use('/products', productsRouter);
app.use('/cart', cartRouter);
app.use('/order', ordersRouter);

app.use(express.static(path.join(__dirname, '../frontend'), {
  maxAge: env.NODE_ENV === 'production' ? '7d' : 0,
  etag: true,
  lastModified: true,
  setHeaders(res, filePath) {
    if (filePath.endsWith('.html')) {
      res.setHeader('Cache-Control', 'no-cache');
    } else if (/\.(css|js|ico|svg|woff2?)$/i.test(filePath)) {
      res.setHeader('Cache-Control', env.NODE_ENV === 'production'
        ? 'public, max-age=604800, immutable'
        : 'public, max-age=0');
    }
  },
}));

app.use(notFoundHandler);
app.use(errorHandler);

const server = app.listen(env.PORT, () => {
  logger.info('Server started', {
    port: env.PORT,
    environment: env.NODE_ENV,
    url: `http://localhost:${env.PORT}`,
  });
});

server.on('error', (err) => {
  if (err.code === 'EADDRINUSE') {
    logger.error(`Port ${env.PORT} is already in use`, {
      hint: 'Stop the other process or change PORT in backend/.env',
      windows: `netstat -ano | findstr :${env.PORT}  then  taskkill /PID <pid> /F`,
    });
    process.exit(1);
  }
  logger.error('Server failed to start', { error: err.message });
  process.exit(1);
});

function shutdown(signal) {
  logger.info(`${signal} received, shutting down gracefully`);
  server.close(() => {
    logger.info('Server closed');
    process.exit(0);
  });

  setTimeout(() => {
    logger.error('Forced shutdown after timeout');
    process.exit(1);
  }, 10000);
}

process.on('SIGTERM', () => shutdown('SIGTERM'));
process.on('SIGINT', () => shutdown('SIGINT'));

module.exports = app;
