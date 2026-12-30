const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

function validateProfile(req, res, next) {
  const { name, email, professional_title, bio } = req.body ?? {};

  if (typeof name !== 'string' || !name.trim()) {
    return res.status(400).json({ error: 'name is required' });
  }
  if (typeof email !== 'string' || !EMAIL_REGEX.test(email.trim())) {
    return res.status(400).json({ error: 'email format is invalid' });
  }
  if (typeof professional_title !== 'string' || !professional_title.trim()) {
    return res.status(400).json({ error: 'professional_title is required' });
  }
  if (bio !== undefined && bio !== null && typeof bio !== 'string') {
    return res.status(400).json({ error: 'bio must be a string' });
  }

  req.body = {
    name: name.trim(),
    email: email.trim(),
    professional_title: professional_title.trim(),
    bio: typeof bio === 'string' && bio.trim() ? bio.trim() : null,
  };

  next();
}

module.exports = validateProfile;