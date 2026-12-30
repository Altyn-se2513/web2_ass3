function notFound(req, res) {
  res.status(404).json({
    error: `No route for ${req.method} ${req.originalUrl}`,
  });
}

function errorHandler(err, req, res, next) {
  if (err instanceof SyntaxError && err.status === 400 && 'body' in err) {
    return res.status(400).json({ error: 'Invalid JSON in request body' });
  }

  if (err.code === '23505') {
    return res.status(409).json({ error: 'Email already exists' });
  }

  console.error(err);
  const status = err.status ?? 500;
  res.status(status).json({
    error: status < 500 ? err.message : 'Internal server error',
  });
}

module.exports = { notFound, errorHandler };