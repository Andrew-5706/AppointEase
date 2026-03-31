const express = require('express');
const {
  register,
  login,
  logout,
  refresh
} = require('../controllers/authController');
const { check } = require('express-validator');
const validate = require('../middleware/validate');
const authenticate = require('../middleware/authenticate');

const router = express.Router();

/**
 * @route   POST /api/v1/auth/register
 */
router.post(
  '/register',
  [
    check('name', 'Name is required').not().isEmpty(),
    check('email', 'Please include a valid email').isEmail(),
    check('password', 'Please enter a password with 6 or more characters').isLength({ min: 6 }),
    check('role', 'Role must be customer, provider, or admin').optional().isIn(['customer', 'provider', 'admin'])
  ],
  validate,
  register
);

/**
 * @route   POST /api/v1/auth/login
 */
router.post(
  '/login',
  [
    check('email', 'Please include a valid email').isEmail(),
    check('password', 'Password is required').exists()
  ],
  validate,
  login
);

/**
 * @route   POST /api/v1/auth/logout
 */
router.post('/logout', authenticate, logout);

/**
 * @route   POST /api/v1/auth/refresh
 */
router.post('/refresh', refresh);

module.exports = router;
