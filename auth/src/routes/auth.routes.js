const express = require('express');
const bcrypt = require('bcryptjs');
const userModel = require('../models/user.model');

const router = express.Router();

router.post('/register', async (req, res, next) => {
    const { username, email, password, fullName } = req.body;

    if (
        typeof username !== 'string' ||
        typeof email !== 'string' ||
        typeof password !== 'string' ||
        typeof fullName?.firstName !== 'string' ||
        typeof fullName?.lastName !== 'string' ||
        !username.trim() ||
        !email.trim() ||
        !password ||
        !fullName.firstName.trim() ||
        !fullName.lastName.trim()
    ) {
        return res.status(400).json({ message: 'Required registration fields are missing.' });
    }

    try {
        const existingUser = await userModel.findOne({
            $or: [{ username }, { email }]
        });

        if (existingUser) {
            return res.status(409).json({ message: 'Username or email is already registered.' });
        }

        const user = await userModel.create({
            username,
            email,
            password: await bcrypt.hash(password, 10),
            fullName
        });

        return res.status(201).json({
            message: 'User registered successfully.',
            user: {
                id: user._id,
                username: user.username,
                email: user.email,
                fullName: user.fullName,
                role: user.role
            }
        });
    } catch (error) {
        if (error.code === 11000) {
            return res.status(409).json({ message: 'Username or email is already registered.' });
        }

        if (error.name === 'ValidationError') {
            return res.status(400).json({ message: error.message });
        }

        return next(error);
    }
});

module.exports = router;
