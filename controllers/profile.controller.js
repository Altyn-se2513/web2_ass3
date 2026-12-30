const Profile = require('../models/profile.model');

async function list(req, res) {
  const profiles = await Profile.findAll(req.query.title);
  res.json(profiles);
}

async function getOne(req, res) {
  const profile = await Profile.findById(Number(req.params.id));
  if (!profile) {
    return res.status(404).json({ error: 'Profile not found' });
  }
  res.json(profile);
}

async function create(req, res) {
  const created = await Profile.create(req.body);
  res.status(201).json(created);
}

async function replace(req, res) {
  const updated = await Profile.update(Number(req.params.id), req.body);
  if (!updated) {
    return res.status(404).json({ error: 'Profile not found' });
  }
  res.json(updated);
}

async function remove(req, res) {
  const deleted = await Profile.remove(Number(req.params.id));
  if (!deleted) {
    return res.status(404).json({ error: 'Profile not found' });
  }
  res.status(204).send();
}

module.exports = { list, getOne, create, replace, remove };
