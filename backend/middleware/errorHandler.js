const logger = require('../utils/logger');
const { env } = require('../config/env');

function notFoundHandler(req, res) {
  if (req.accepts('html') && !req.path.startsWith('/api') && !req.path.startsWith('/products') && !req.path.startsWith('/cart') && !req.path.startsWith('/order')) {
    return res.status(404).sendFile('404.html', { root: require('path').join(__dirname, '../../frontend') });
  }
  res.status(404).json({ error: 'Route not found' });
}

function errorHandler(err, req, res, next) {
  logger.error('Unhandled error', {
    path: req.path,
    method: req.method,
    error: err.message,
    stack: env.NODE_ENV === 'development' ? err.stack : undefined,
  });

  if (err.type === 'entity.parse.failed') {
    return res.status(400).json({ error: 'Invalid JSON body' });
  }

  if (err.message === 'Not allowed by CORS') {
    return res.status(403).json({ error: 'CORS policy violation' });
  }

  const status = err.status || 500;
  const message = status < 500
    ? err.message
    : (env.NODE_ENV === 'production' ? 'Internal server error' : err.message);

  res.status(status).json({ error: message });
}

module.exports = { notFoundHandler, errorHandler };
