const { env } = require('../config/env');

function setPublicCache(maxAgeSeconds) {
  return (req, res, next) => {
    if (req.method === 'GET') {
      const directive = env.NODE_ENV === 'production'
        ? `public, max-age=${maxAgeSeconds}, stale-while-revalidate=30`
        : `public, max-age=${maxAgeSeconds}`;
      res.set('Cache-Control', directive);
    }
    next();
  };
}

module.exports = { setPublicCache };
