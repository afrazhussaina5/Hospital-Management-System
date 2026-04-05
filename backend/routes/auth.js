const express = require('express');
const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const User = require('../models/User');

const router = express.Router();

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

// Register Route
router.post('/register', async (req, res) => {
  try {
    const { fullName, email, password, gender, age, contactNumber, address, role, specialty } = req.body;
    let user = await User.findOne({ email });
    if (user) return res.status(400).json({ msg: 'User already exists' });

    const salt = await bcrypt.genSalt(10);
    const hashedPassword = await bcrypt.hash(password, salt);

    user = new User({
      fullName, email, password: hashedPassword, gender, age, contactNumber, address, role, specialty
    });
    await user.save();
    
    res.status(201).json({ msg: 'Registered successfully', user });
  } catch (err) {
    console.error(err);
    res.status(500).json({ msg: 'Server error' });
  }
});

// Login Route
router.post('/login', async (req, res) => {
  try {
    const { email, password, role } = req.body; // e.g. role check if needed
    
    const user = await User.findOne({ email });
    if (!user) return res.status(400).json({ msg: 'Invalid credentials' });
    
    // Optional role validation based on login form
    if (role && user.role !== role && role !== "management" && user.role !== "management") {
       return res.status(400).json({ msg: 'Unmatched role' });
    }

    const isMatch = await bcrypt.compare(password, user.password);
    if (!isMatch) return res.status(400).json({ msg: 'Invalid credentials' });

    const payload = { id: user._id, role: user.role, name: user.fullName };
    const token = jwt.sign(payload, process.env.JWT_SECRET || '12345', { expiresIn: '1d' });
    
    res.json({ token, role: user.role, user });
  } catch (err) {
    console.error(err);
    res.status(500).json({ msg: 'Server error' });
  }
});

// Update Profile Route
router.put('/profile', auth, async (req, res) => {
  try {
    const updateFields = {};
    const allowedFields = ['fullName', 'contactNumber', 'address', 'bio', 'availability', 'email'];
    
    // Only copy fields that are present in the request body
    allowedFields.forEach(field => {
      if (req.body[field] !== undefined) {
        updateFields[field] = req.body[field];
      }
    });

    const user = await User.findByIdAndUpdate(req.user.id, { $set: updateFields }, { new: true }).select('-password');
    res.json(user);
  } catch (err) {
    console.error(err);
    res.status(500).json({ msg: 'Server error' });
  }
});

module.exports = router;
