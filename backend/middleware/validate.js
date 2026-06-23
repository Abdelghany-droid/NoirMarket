const UUID_REGEX = /^[0-9a-f]{8}-[0-9a-f]{4}-[1-5][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i;

function isValidUUID(value) {
  return typeof value === 'string' && UUID_REGEX.test(value);
}

function validateUUID(paramName) {
  return (req, res, next) => {
    const value = req.params[paramName];
    if (!isValidUUID(value)) {
      return res.status(400).json({ error: `Invalid ${paramName}` });
    }
    next();
  };
}

function validateBodyUUID(fieldName) {
  return (req, res, next) => {
    const value = req.body[fieldName];
    if (value && !isValidUUID(value)) {
      return res.status(400).json({ error: `Invalid ${fieldName}` });
    }
    next();
  };
}

module.exports = { isValidUUID, validateUUID, validateBodyUUID };
