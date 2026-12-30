const express = require('express');
const pool = require('./config/db');
const profileRoutes = require('./routes/profileRoutes');
const { notFound, errorHandler } = require('./middleware/errors');

const app = express();
const PORT = 3000;

app.use(express.json());
app.use('/api/profiles', profileRoutes);
app.use(notFound);
app.use(errorHandler);

async function startServer() {
  try {
    const result = await pool.query('SELECT current_database() AS db');
    const dbName = result.rows[0]?.db;

    if (dbName !== 'portfolio_db') {
      console.error('Connected to unexpected database:', dbName);
      process.exit(1);
    }

    console.log(`Connected to database: ${dbName}`);
    app.listen(PORT, (err) => {
      if (err) {
        console.error('Server did not start:', err.code);
        process.exit(1);
      }
      console.log(`Server running on http://localhost:${PORT}`);
    });
  } catch (err) {
    console.error('Database connection failed');
    process.exit(1);
  }
}

startServer();