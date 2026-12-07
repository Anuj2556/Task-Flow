const express = require('express');
const router = express.Router();
const authController = require('../Controller/auth.controller');
const { authenticate } = require('../Middleware/auth.middleware');
const { validateBody, registerSchema, loginSchema } = require('../Middleware/validate.middleware');
const rateLimit = require('express-rate-limit');

// Auth rate limiters
const loginLimiter = rateLimit({
  windowMs: 15 * 60 * 1000, // 15 minutes
  max: 10, // 10 attempts per IP per window
  message: { message: 'Too many login attempts. Please try again later.' },
  standardHeaders: true,
  legacyHeaders: false
});

const registerLimiter = rateLimit({
  windowMs: 60 * 60 * 1000, // 1 hour
  max: 20, // 20 registrations per IP per hour
  message: { message: 'Too many registration attempts. Please try again later.' },
  standardHeaders: true,
  legacyHeaders: false
});

router.post('/register', registerLimiter, validateBody(registerSchema), authController.register);
router.post('/login', loginLimiter, validateBody(loginSchema), authController.login);

module.exports = router;
