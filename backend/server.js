require('dotenv').config();
const express = require('express');
const cors = require('cors');
const connectDB = require('./db');

const app = express();
app.use(cors());
app.use(express.json());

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