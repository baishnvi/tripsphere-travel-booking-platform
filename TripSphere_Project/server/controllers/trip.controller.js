const Trip = require('../models/Trip');
const Booking = require('../models/Booking');

const DURATIONS = ['3 days', '5 days', '7 days', '10 days', '2 weeks', '1 month'];
const DEFAULT_IMAGE = '/images/default-trip.svg';

// @desc    Get all trips
// @access  Public
exports.getTrips = async (req, res) => {
  try {
    const trips = await Trip.find().sort({ startDate: 1 });
    res.json(trips);
  } catch (error) {
    console.error('Get trips error:', error);
    res.status(500).json({ message: 'Server error' });
  }
};

// @desc    Get single trip
// @access  Public
exports.getTrip = async (req, res) => {
  try {
    const trip = await Trip.findById(req.params.id);
    if (!trip) {
      return res.status(404).json({ message: 'Trip not found' });
    }
    res.json(trip);
  } catch (error) {
    if (error.name === 'CastError') {
      return res.status(404).json({ message: 'Trip not found' });
    }
    console.error('Get trip error:', error);
    res.status(500).json({ message: 'Server error' });
  }
};

// @desc    Create trip
// @access  Private
exports.createTrip = async (req, res) => {
  try {
    const {
      title,
      description,
      destination,
      price,
      duration,
      startDate,
      endDate,
      capacity,
      highlights,
      itinerary,
      image
    } = req.body;

    if (!title || !description || !destination || !price || !duration || !startDate || !endDate || !capacity || !itinerary) {
      return res.status(400).json({ message: 'All required fields must be provided' });
    }

    if (!DURATIONS.includes(duration)) {
      return res.status(400).json({ message: 'Please choose a valid trip duration' });
    }

    const start = new Date(startDate);
    const end = new Date(endDate);
    if (Number.isNaN(start.getTime()) || Number.isNaN(end.getTime())) {
      return res.status(400).json({ message: 'Please provide valid departure and return dates' });
    }
    if (end <= start) {
      return res.status(400).json({ message: 'The return date must be after the departure date' });
    }

    const capacityNumber = Number(capacity);
    const priceNumber = Number(price);
    if (!Number.isFinite(capacityNumber) || capacityNumber < 1) {
      return res.status(400).json({ message: 'Capacity must be at least 1' });
    }
    if (!Number.isFinite(priceNumber) || priceNumber < 0) {
      return res.status(400).json({ message: 'Price must be a positive number' });
    }

    const trip = new Trip({
      title,
      description,
      destination,
      price: priceNumber,
      duration,
      startDate: start,
      endDate: end,
      capacity: capacityNumber,
      image: image || DEFAULT_IMAGE,
      highlights: Array.isArray(highlights) ? highlights : [],
      itinerary,
      availableSpots: capacityNumber
    });

    await trip.save();
    res.status(201).json({
      message: 'Trip created successfully',
      trip
    });
  } catch (error) {
    console.error('Create trip error:', error);
    if (error.name === 'ValidationError') {
      return res.status(400).json({ message: Object.values(error.errors)[0].message });
    }
    res.status(500).json({ message: 'Server error' });
  }
};

// @desc    Update trip
// @access  Private
exports.updateTrip = async (req, res) => {
  try {
    const trip = await Trip.findById(req.params.id);
    if (!trip) {
      return res.status(404).json({ message: 'Trip not found' });
    }

    const editable = [
      'title',
      'description',
      'destination',
      'price',
      'duration',
      'startDate',
      'endDate',
      'capacity',
      'highlights',
      'itinerary',
      'image'
    ];

    // Seats already sold under the current capacity.
    const booked = Math.max(0, trip.capacity - trip.availableSpots);

    editable.forEach((field) => {
      if (req.body[field] !== undefined) {
        trip[field] = req.body[field];
      }
    });

    if (req.body.capacity !== undefined) {
      const nextCapacity = Number(req.body.capacity);
      if (!Number.isFinite(nextCapacity) || nextCapacity < 1) {
        return res.status(400).json({ message: 'Capacity must be at least 1' });
      }
      trip.capacity = nextCapacity;
      trip.availableSpots = Math.max(0, nextCapacity - booked);
    }

    if (req.body.duration !== undefined && !DURATIONS.includes(req.body.duration)) {
      return res.status(400).json({ message: 'Please choose a valid trip duration' });
    }

    trip.updatedAt = new Date();
    await trip.save();

    res.json({
      message: 'Trip updated successfully',
      trip
    });
  } catch (error) {
    console.error('Update trip error:', error);
    if (error.name === 'ValidationError') {
      return res.status(400).json({ message: Object.values(error.errors)[0].message });
    }
    res.status(500).json({ message: 'Server error' });
  }
};

// @desc    Delete trip
// @access  Private
exports.deleteTrip = async (req, res) => {
  try {
    const trip = await Trip.findByIdAndDelete(req.params.id);

    if (!trip) {
      return res.status(404).json({ message: 'Trip not found' });
    }

    await Booking.deleteMany({ trip: trip._id });

    res.json({
      message: 'Trip deleted successfully'
    });
  } catch (error) {
    console.error('Delete trip error:', error);
    res.status(500).json({ message: 'Server error' });
  }
};
