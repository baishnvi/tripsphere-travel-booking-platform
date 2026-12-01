const Booking = require('../models/Booking');
const Trip = require('../models/Trip');

const MAX_SEATS_PER_BOOKING = 10;

function parseQuantity(value) {
  const quantity = Number(value);
  if (!Number.isInteger(quantity) || quantity < 1) return null;
  return quantity;
}

// @desc    Get bookings for the signed-in user
// @access  Private
exports.getBookings = async (req, res) => {
  try {
    const bookings = await Booking.find({ user: req.user.userId })
      .sort({ createdAt: -1 })
      .populate('trip');
    res.json(bookings);
  } catch (error) {
    console.error('Get bookings error:', error);
    res.status(500).json({ message: 'Server error' });
  }
};

// @desc    Get a single booking owned by the signed-in user
// @access  Private
exports.getBooking = async (req, res) => {
  try {
    const booking = await Booking.findOne({
      _id: req.params.id,
      user: req.user.userId
    }).populate('trip');

    if (!booking) {
      return res.status(404).json({ message: 'Booking not found' });
    }
    res.json(booking);
  } catch (error) {
    console.error('Get booking error:', error);
    res.status(500).json({ message: 'Server error' });
  }
};

// @desc    Create a booking
// @access  Private
exports.createBooking = async (req, res) => {
  try {
    const { tripId } = req.body;
    const quantity = parseQuantity(req.body.quantity ?? 1);

    if (!tripId) {
      return res.status(400).json({ message: 'Trip ID is required' });
    }
    if (quantity === null) {
      return res.status(400).json({ message: 'Number of travellers must be a whole number of at least 1' });
    }
    if (quantity > MAX_SEATS_PER_BOOKING) {
      return res.status(400).json({ message: `You can book at most ${MAX_SEATS_PER_BOOKING} seats at a time` });
    }

    const existingTrip = await Trip.findById(tripId);
    if (!existingTrip) {
      return res.status(404).json({ message: 'Trip not found' });
    }
    if (existingTrip.availableSpots < quantity) {
      return res.status(400).json({
        message: `Only ${existingTrip.availableSpots} spot(s) left on this trip`,
        availableSpots: existingTrip.availableSpots
      });
    }

    // Atomically reserve the seats so two people cannot book the last spot.
    const trip = await Trip.findOneAndUpdate(
      { _id: tripId, availableSpots: { $gte: quantity } },
      { $inc: { availableSpots: -quantity } },
      { returnDocument: 'after' }
    );

    if (!trip) {
      return res.status(400).json({ message: 'Not enough available spots' });
    }

    let booking;
    try {
      booking = await Booking.create({
        user: req.user.userId,
        trip: trip._id,
        quantity,
        totalPrice: trip.price * quantity,
        status: 'confirmed'
      });
    } catch (error) {
      // Put the seats back if the booking could not be written.
      await Trip.findByIdAndUpdate(trip._id, { $inc: { availableSpots: quantity } });
      throw error;
    }

    await booking.populate('trip');

    res.status(201).json({
      message: 'Booking created successfully',
      booking,
      remainingSpots: trip.availableSpots
    });
  } catch (error) {
    console.error('Create booking error:', error);
    res.status(500).json({ message: 'Server error' });
  }
};

// @desc    Update a booking (seat count)
// @access  Private
exports.updateBooking = async (req, res) => {
  try {
    const booking = await Booking.findOne({
      _id: req.params.id,
      user: req.user.userId
    });

    if (!booking) {
      return res.status(404).json({ message: 'Booking not found' });
    }
    if (booking.status === 'cancelled') {
      return res.status(400).json({ message: 'Cancelled bookings cannot be changed' });
    }

    const nextQuantity = parseQuantity(req.body.quantity);
    if (nextQuantity === null) {
      return res.status(400).json({ message: 'Number of travellers must be a whole number of at least 1' });
    }

    const trip = await Trip.findById(booking.trip);
    if (!trip) {
      return res.status(404).json({ message: 'Trip not found' });
    }

    const delta = nextQuantity - booking.quantity;
    if (delta > trip.availableSpots) {
      return res.status(400).json({
        message: `Only ${trip.availableSpots} extra spot(s) available`,
        availableSpots: trip.availableSpots
      });
    }

    if (delta !== 0) {
      trip.availableSpots -= delta;
      await trip.save();
    }

    booking.quantity = nextQuantity;
    booking.totalPrice = trip.price * nextQuantity;
    await booking.save();
    await booking.populate('trip');

    res.json({
      message: 'Booking updated successfully',
      booking
    });
  } catch (error) {
    console.error('Update booking error:', error);
    res.status(500).json({ message: 'Server error' });
  }
};

// @desc    Cancel a booking and release its seats
// @access  Private
exports.cancelBooking = async (req, res) => {
  try {
    const booking = await Booking.findOne({
      _id: req.params.id,
      user: req.user.userId
    });

    if (!booking) {
      return res.status(404).json({ message: 'Booking not found' });
    }
    if (booking.status === 'cancelled') {
      return res.status(400).json({ message: 'This booking is already cancelled' });
    }

    booking.status = 'cancelled';
    await booking.save();

    await Trip.findByIdAndUpdate(booking.trip, {
      $inc: { availableSpots: booking.quantity }
    });

    await booking.populate('trip');

    res.json({
      message: 'Booking cancelled successfully',
      booking
    });
  } catch (error) {
    console.error('Cancel booking error:', error);
    res.status(500).json({ message: 'Server error' });
  }
};
