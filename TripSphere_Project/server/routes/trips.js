const express = require('express');
const router = express.Router();
const {
  getTrips,
  getTrip,
  createTrip,
  updateTrip,
  deleteTrip
} = require('../controllers/trip.controller');
const { protect } = require('../middleware/auth.middleware');

// Public browsing
router.get('/', getTrips);
router.get('/:id', getTrip);

// Managing trips requires an account
router.post('/', protect, createTrip);
router.put('/:id', protect, updateTrip);
router.delete('/:id', protect, deleteTrip);

module.exports = router;
