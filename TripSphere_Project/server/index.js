const path = require('path');
const fs = require('fs');
const express = require('express');
const mongoose = require('mongoose');
const cors = require('cors');
require('dotenv').config();

const { protect } = require('./middleware/auth.middleware');
const authRoutes = require('./routes/auth');
const userRoutes = require('./routes/users');
const tripRoutes = require('./routes/trips');
const bookingRoutes = require('./routes/bookings');
const { seedDatabase } = require('./seed');

const app = express();

app.use(cors());
app.use(express.json());

// API routes
app.use('/api/auth', authRoutes);
app.use('/api/users', protect, userRoutes);
app.use('/api/trips', tripRoutes);
app.use('/api/bookings', protect, bookingRoutes);

app.get('/api/health', (req, res) => {
  res.json({
    status: 'ok',
    service: 'TripSphere API',
    database: mongoose.connection.readyState === 1 ? 'connected' : 'disconnected',
    uptime: Math.round(process.uptime())
  });
});

// Unknown API route
app.use('/api', (req, res) => {
  res.status(404).json({ message: 'API route not found' });
});

// Serve the production React build when it exists (npm run build).
const clientBuild = path.join(__dirname, '..', 'client', 'dist');
const hasClientBuild = fs.existsSync(path.join(clientBuild, 'index.html'));

if (hasClientBuild) {
  app.use(express.static(clientBuild));
  app.use((req, res, next) => {
    if (req.method === 'GET' && !req.path.startsWith('/api')) {
      return res.sendFile(path.join(clientBuild, 'index.html'));
    }
    return next();
  });
} else {
  app.get('/', (req, res) => {
    res.json({ message: 'TripSphere API is running' });
  });
}

// Error handler
app.use((err, req, res, next) => {
  console.error(err.stack || err);
  res.status(500).json({ message: 'Something went wrong!' });
});

const PORT = process.env.PORT || 5000;

async function start() {
  try {
    if (!process.env.MONGO_URI) {
      throw new Error('MONGO_URI is missing from the .env file');
    }

    await mongoose.connect(process.env.MONGO_URI);
    console.log('Connected to MongoDB');

    await seedDatabase();

    app.listen(PORT, () => {
      console.log(`Server running on port ${PORT}`);
      console.log(`API ready at http://localhost:${PORT}/api`);
    });
  } catch (error) {
    console.error('Startup error:', error.message);
    process.exit(1);
  }
}

start();
