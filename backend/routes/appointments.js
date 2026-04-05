const express = require('express');
const router = express.Router();
const Appointment = require('../models/Appointment');
const jwt = require('jsonwebtoken');

// Basic auth middleware
const auth = (req, res, next) => {
    const token = req.header('x-auth-token');
    if (!token) return res.status(401).json({ msg: 'No token, authorization denied' });
    try {
        const decoded = jwt.verify(token, process.env.JWT_SECRET || '12345');
        req.user = decoded;
        next();
    } catch (e) {
        res.status(400).json({ msg: 'Token is not valid' });
    }
};

// Book appointment
router.post('/book', auth, async (req, res) => {
    try {
        const { doctorId, date, time, problem, type } = req.body;
        const newAppt = new Appointment({
            patientName: req.user.name,
            patientId: req.user.id,
            doctorId,
            date,
            time,
            problem,
            type: type || "regular",
            status: "Pending" // Initial status
        });
        await newAppt.save();
        res.status(201).json(newAppt);
    } catch (err) {
        console.error(err);
        res.status(500).send('Server error');
    }
});

// Get My Appointments (Patient)
router.get('/me', auth, async (req, res) => {
    try {
        const appointments = await Appointment.find({ patientId: req.user.id }).populate('doctorId', 'fullName specialty');
        res.json(appointments);
    } catch (err) {
        console.error(err);
        res.status(500).send('Server error');
    }
});

// Get Doctor Appointments (Doctor)
router.get('/doctor', auth, async (req, res) => {
    try {
        const date = req.query.date; // Optional filter
        const query = { doctorId: req.user.id };
        if (date) query.date = date;
        
        const appointments = await Appointment.find(query).populate('patientId', 'fullName age gender contactNumber');
        res.json(appointments);
    } catch (err) {
        console.error(err);
        res.status(500).send('Server error');
    }
});

// Update status (Doctor / Management)
router.put('/:id/status', auth, async (req, res) => {
    try {
        const { status } = req.body;
        const appt = await Appointment.findByIdAndUpdate(req.params.id, { status }, { new: true });
        res.json(appt);
    } catch (err) {
        res.status(500).send('Server error');
    }
});

module.exports = router;
