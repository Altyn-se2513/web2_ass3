const pool = require('../config/db');

async function findAll(title) {
  if (title) {
    const escapedTitle = String(title).replace(/[\\%_]/g, ch => '\\' + ch);

    const { rows } = await pool.query(
      'SELECT * FROM profiles WHERE professional_title ILIKE $1 ORDER BY id',
      [`%${escapedTitle}%`]
    );
    return rows;
  }

  const { rows } = await pool.query('SELECT * FROM profiles ORDER BY id');
  return rows;
}

async function findById(id) {
  const { rows } = await pool.query('SELECT * FROM profiles WHERE id = $1', [id]);
  return rows[0] || null;
}

async function create({ name, email, professional_title, bio = null }) {
  const { rows } = await pool.query(
    `INSERT INTO profiles (name, email, professional_title, bio)
     VALUES ($1, $2, $3, $4)
     RETURNING *`,
    [name, email, professional_title, bio]
  );
  return rows[0];
}

async function update(id, { name, email, professional_title, bio = null }) {
  const { rows } = await pool.query(
    `UPDATE profiles
     SET name = $1, email = $2, professional_title = $3, bio = $4
     WHERE id = $5
     RETURNING *`,
    [name, email, professional_title, bio, id]
  );
  return rows[0] || null;
}

async function remove(id) {
  const { rowCount } = await pool.query('DELETE FROM profiles WHERE id = $1', [id]);
  return rowCount > 0;
}

module.exports = { findAll, findById, create, update, remove };