const express = require('express');
const router = express.Router();
const { getProfile, updateProfile } = require('../controllers/user.controller');

// @route   GET /api/users/profile
// @desc    Get user profile
// @access  Private
router.get('/profile', getProfile);

// @route   PUT /api/users/profile
// @desc    Update user profile
// @access  Private
router.put('/profile', updateProfile);

module.exports = router;