const express = require('express');
const router = express.Router();
const { Tour, Booking } = require('../models');
const { body, validationResult } = require('express-validator');

// Get all tours
router.get('/tours', async (req, res) => {
    try {
        const tours = await Tour.findAll();
        res.json(tours);
    } catch (error) {
        console.error('Error fetching tours:', error);
        res.status(500).json({ error: 'Internal server error' });
    }
});

// Get tour by ID
router.get('/tours/:id', async (req, res) => {
    try {
        const tour = await Tour.findByPk(req.params.id);
        if (!tour) {
            return res.status(404).json({ error: 'Tour not found' });
        }
        res.json(tour);
    } catch (error) {
        console.error('Error fetching tour:', error);
        res.status(500).json({ error: 'Internal server error' });
    }
});

// Create a new booking
router.post('/bookings', [
    body('tourId').isInt().withMessage('Invalid tour ID'),
    body('customerName').notEmpty().withMessage('Name is required'),
    body('customerEmail').isEmail().withMessage('Invalid email'),
    body('customerPhone').notEmpty().withMessage('Phone is required'),
    body('numberOfPeople').isInt({ min: 1 }).withMessage('Invalid number of people'),
    body('totalPrice').isFloat({ min: 0 }).withMessage('Invalid price')
], async (req, res) => {
    try {
        // Validate request
        const errors = validationResult(req);
        if (!errors.isEmpty()) {
            return res.status(400).json({ errors: errors.array() });
        }

        // Check if tour exists and has available seats
        const tour = await Tour.findByPk(req.body.tourId);
        if (!tour) {
            return res.status(404).json({ error: 'Tour not found' });
        }

        if (tour.availableSeats < req.body.numberOfPeople) {
            return res.status(400).json({ error: 'Not enough available seats' });
        }

        // Create booking
        const booking = await Booking.create(req.body);

        // Update available seats
        await tour.update({
            availableSeats: tour.availableSeats - req.body.numberOfPeople
        });

        res.status(201).json(booking);
    } catch (error) {
        console.error('Error creating booking:', error);
        res.status(500).json({ error: 'Internal server error' });
    }
});

// Get all bookings
router.get('/bookings', async (req, res) => {
    try {
        const bookings = await Booking.findAll({
            include: [{
                model: Tour,
                attributes: ['title', 'destination']
            }]
        });
        res.json(bookings);
    } catch (error) {
        console.error('Error fetching bookings:', error);
        res.status(500).json({ error: 'Internal server error' });
    }
});

module.exports = router; 