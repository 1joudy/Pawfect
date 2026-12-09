require('dotenv').config();
const express = require('express');
const cors = require('cors');
const connectDB = require('./db');

// Local development without a backend/.env: keep login working with a throwaway
// secret. Set JWT_SECRET in backend/.env (from .env.example) for anything real.
if (!process.env.JWT_SECRET) {
  process.env.JWT_SECRET = 'pawfect-development-secret-change-me';
  console.warn('JWT_SECRET not set — using a development default. Create backend/.env from .env.example.');
}

const app = express();
app.use(cors());
// Room for a pet photo chosen from the user's computer.
app.use(express.json({ limit: '5mb' }));

app.get('/api/health', (req, res) => {
  res.json({ status: 'ok' });
});

app.use('/api/auth', require('./routes/authRoutes'));
app.use('/api/pets', require('./routes/petRoutes'));
app.use('/api/requests', require('./routes/requestRoutes'));
app.use('/api/owner', require('./routes/ownerRoutes'));

connectDB()
  .then(() => {
    app.listen(3000, () => console.log('API running on port 3000'));
  })
  .catch((err) => console.error('Database connection failed:', err.message));