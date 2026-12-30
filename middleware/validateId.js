function validateId(req, res, next) {
  if (!/^[1-9]\d*$/.test(req.params.id)) {
    return res.status(400).json({ error: 'id must be a positive integer' });
  }

  if (Number(req.params.id) > 2147483647) {
    return res.status(404).json({ error: 'Profile not found' });
  }

  next();
}

module.exports = validateId;