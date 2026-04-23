const express = require('express');
const router = express.Router();
const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const User = require('../models/User');

// POST /api/register
router.post('/register', async (req, res) => {
    console.log("HIT REGISTER ROUTE with body:", req.body);
    const { Name, Email, Password } = req.body;
    try {
        let user = await User.findOne({ Email });
        if (user) {
            console.log("User already exists:", Email);
            return res.status(400).json({ msg: 'User already exists' });
        }
        user = new User({ Name, Email, Password });
        await user.save();
        console.log("User saved successfully");
        res.status(201).json({ msg: 'User registered successfully' });
    } catch (err) {
        console.log('SERVER ERROR DURING REGISTRATION:', err);
        res.status(500).send(err.stack || err.message || String(err));
    }
});

// POST /api/login
router.post('/login', async (req, res) => {
    const { Email, Password } = req.body;
    try {
        const user = await User.findOne({ Email });
        if (!user) {
            return res.status(400).json({ msg: 'Invalid credentials' });
        }
        const isMatch = await bcrypt.compare(Password, user.Password);
        if (!isMatch) {
            return res.status(400).json({ msg: 'Invalid credentials' });
        }
        const payload = { user: { id: user.id } };
        jwt.sign(payload, process.env.JWT_SECRET, { expiresIn: '1h' }, (err, token) => {
            if (err) throw err;
            res.json({ token, user: { id: user.id, name: user.Name, email: user.Email } });
        });
    } catch (err) {
        res.status(500).send('Server error');
    }
});

module.exports = router;
