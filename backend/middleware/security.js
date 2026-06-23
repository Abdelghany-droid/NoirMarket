const helmet = require('helmet');
const cors = require('cors');
const rateLimit = require('express-rate-limit');
const compression = require('compression');
const { env } = require('../config/env');

function createCorsOptions() {
  if (env.NODE_ENV === 'production' && env.CORS_ORIGIN) {
    const allowedOrigins = env.CORS_ORIGIN.split(',').map((o) => o.trim());
    return {
      origin(origin, callback) {
        if (!origin || allowedOrigins.includes(origin)) {
          callback(null, true);
        } else {
          callback(new Error('Not allowed by CORS'));
        }
      },
      credentials: true,
    };
  }

  return { origin: true, credentials: true };
}

const apiLimiter = rateLimit({
  windowMs: env.RATE_LIMIT_WINDOW_MS,
  max: env.RATE_LIMIT_MAX,
  standardHeaders: true,
  legacyHeaders: false,
  message: { error: 'Too many requests, please try again later' },
});

function getSupabaseConnectSources() {
  const sources = ["'self'"];
  if (!env.DEMO_MODE && env.SUPABASE_URL) {
    sources.push(env.SUPABASE_URL);
    try {
      const { host } = new URL(env.SUPABASE_URL);
      sources.push(`wss://${host}`);
    } catch {
      // validated at startup in production mode
    }
  }
  return sources;
}

function applySecurityMiddleware(app) {
  app.use(helmet({
    contentSecurityPolicy: {
      directives: {
        defaultSrc: ["'self'"],
        scriptSrc: ["'self'", "'unsafe-inline'", 'https://cdn.jsdelivr.net'],
        styleSrc: ["'self'", "'unsafe-inline'", 'https://fonts.googleapis.com'],
        fontSrc: ["'self'", 'https://fonts.gstatic.com'],
        imgSrc: ["'self'", 'data:', 'https://images.unsplash.com', 'https://picsum.photos', 'https://fastly.picsum.photos'],
        connectSrc: getSupabaseConnectSources(),
        frameSrc: ["'none'"],
        objectSrc: ["'none'"],
      },
    },
    crossOriginEmbedderPolicy: false,
  }));

  app.use(cors(createCorsOptions()));
  app.use(compression());
  app.use('/cart', apiLimiter);
  app.use('/order', apiLimiter);
}

module.exports = { applySecurityMiddleware, apiLimiter };
