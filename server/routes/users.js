const express = require('express');
const {
  getMe,
  updateDetails,
  updatePassword
} = require('../controllers/userController');
const { check } = require('express-validator');
const validate = require('../middleware/validate');
const authenticate = require('../middleware/authenticate');

const router = express.Router();

// All routes here are private
router.use(authenticate);

/**
 * @route   GET /api/v1/users/me
 */
router.get('/me', getMe);

/**
 * @route   PATCH /api/v1/users/me
 */
router.patch(
  '/me',
  [
    check('name', 'Name cannot be empty').optional().not().isEmpty(),
    check('phone', 'Please provide a valid phone number').optional().isMobilePhone()
  ],
  validate,
  updateDetails
);

/**
 * @route   PATCH /api/v1/users/me/password
 */
router.patch(
  '/me/password',
  [
    check('currentPassword', 'Current password is required').exists(),
    check('newPassword', 'New password must be 6 or more characters').isLength({ min: 6 })
  ],
  validate,
  updatePassword
);

module.exports = router;
