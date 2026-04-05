const express = require('express');
const router = express.Router();
const User = require('../models/User');
const Appointment = require('../models/Appointment');
const jwt = require('jsonwebtoken');

const auth = (req, res, next) => {
    const token = req.header('x-auth-token');
    if (!token) return res.status(401).json({ msg: 'No token' });
    try {
        req.user = jwt.verify(token, process.env.JWT_SECRET || '12345');
        next();
    } catch (e) {
        res.status(400).json({ msg: 'Invalid token' });
    }
};

// Public/patient use to see doctors
router.get('/doctors', async (req, res) => {
    try {
        const doctors = await User.find({ role: 'doctor' }).select('-password');
        res.json(doctors);
    } catch (err) {
        res.status(500).send('Server error');
    }
});

// Management route: Get patients
router.get('/patients', auth, async (req, res) => {
    try {
        const patients = await User.find({ role: 'patient' }).select('-password');
        res.json(patients);
    } catch (err) {
        res.status(500).send('Server error');
    }
});

// Management route: Book on behalf of patient
router.post('/book', auth, async (req, res) => {
    try {
        if(req.user.role !== 'management') return res.status(403).json({msg: 'Access denied'});
        const { patientId, doctorId, date, time, problem, type } = req.body;
        
        const patient = await User.findById(patientId);
        
        const newAppt = new Appointment({
            patientName: patient ? patient.fullName : 'Unknown',
            patientId,
            doctorId,
            date,
            time,
            problem,
            type: type || "regular",
            status: "Approved" // Admin booked starts as approved
        });
        await newAppt.save();
        res.status(201).json(newAppt);
    } catch (err) {
        console.error(err);
        res.status(500).send('Server error');
    }
});


// Management route: Get stats
router.get('/stats', auth, async (req, res) => {
    try {
        if(req.user.role !== 'management') return res.status(403).json({msg: 'Access denied'});
        
        const totalPatients = await User.countDocuments({ role: 'patient' });
        const totalDoctors = await User.countDocuments({ role: 'doctor' });
        const totalAppointments = await Appointment.countDocuments();
        const pendingAppointments = await Appointment.countDocuments({ status: 'Pending' });
        const approvedAppointments = await Appointment.countDocuments({ status: 'Approved' });
        const emergencyAlerts = await Appointment.countDocuments({ type: 'emergency', status: { $in: ['Pending', 'Approved'] } });
        
        res.json({ totalPatients, totalDoctors, totalAppointments, pendingAppointments, approvedAppointments, emergencyAlerts });
    } catch (err) {
        res.status(500).send('Server error');
    }
});

// Management route: Get all users
router.get('/users', auth, async (req, res) => {
    try {
        const users = await User.find().select('-password');
        res.json(users);
    } catch (err) {
        res.status(500).send('Server error');
    }
});

// Management route: Get all appointments
router.get('/appointments', auth, async (req, res) => {
    try {
        const appointments = await Appointment.find().populate('patientId', 'fullName email').populate('doctorId', 'fullName specialty');
        res.json(appointments);
    } catch (err) {
        res.status(500).send('Server error');
    }
});

// Additional routes like delete user etc.
router.delete('/users/:id', auth, async (req, res) => {
    try {
        if(req.user.role !== 'management') return res.status(403).json({msg: 'Access denied'});
        await User.findByIdAndDelete(req.params.id);
        res.json({msg: 'User deleted'});
    } catch (err) {
        res.status(500).send('Server err');
    }
});

module.exports = router;
