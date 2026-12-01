const express = require('express');
const router = express.Router();
const { 
  getBookings, 
  getBooking, 
  createBooking, 
  updateBooking, 
  cancelBooking 
} = require('../controllers/booking.controller');

// @route   GET /api/bookings
// @desc    Get all bookings
// @access  Public
router.get('/', getBookings);

// @route   GET /api/bookings/:id
// @desc    Get single booking
// @access  Public
router.get('/:id', getBooking);

// @route   POST /api/bookings
// @desc    Create new booking
// @access  Private
router.post('/', createBooking);

// @route   PUT /api/bookings/:id
// @desc    Update booking
// @access  Private
router.put('/:id', updateBooking);

// @route   PUT /api/bookings/:id/cancel
// @desc    Cancel booking
// @access  Private
router.put('/:id/cancel', cancelBooking);

module.exports = router;