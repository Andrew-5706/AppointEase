const express = require('express');
const {
  getUsers,
  toggleUserStatus,
  getAllAppointments,
  getStats
} = require('../controllers/adminController');
const authenticate = require('../middleware/authenticate');
const authorize = require('../middleware/authorise');

const router = express.Router();

// All routes are protected and restricted to admin
router.use(authenticate);
router.use(authorize('admin'));

/**
 * @route   GET /api/v1/admin/stats
 */
router.get('/stats', getStats);

/**
 * @route   GET /api/v1/admin/users
 */
router.get('/users', getUsers);

/**
 * @route   PATCH /api/v1/admin/users/:id/status
 */
router.patch('/users/:id/status', toggleUserStatus);

/**
 * @route   GET /api/v1/admin/appointments
 */
router.get('/appointments', getAllAppointments);

module.exports = router;
