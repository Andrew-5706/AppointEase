const express = require('express');
const {
  createAppointment,
  getMyAppointments,
  getAppointment,
  confirmAppointment,
  completeAppointment,
  cancelAppointment,
  rescheduleAppointment,
  getProviderAppointments
} = require('../controllers/appointmentController');
const { check } = require('express-validator');
const validate = require('../middleware/validate');
const authenticate = require('../middleware/authenticate');
const authorize = require('../middleware/authorise');

const router = express.Router();

// All routes are private
router.use(authenticate);

/**
 * @route   POST /api/v1/appointments
 */
router.post(
  '/',
  authorize('customer'),
  [
    check('serviceId', 'Service ID is required').isMongoId(),
    check('startTime', 'Valid start time is required').isISO8601()
  ],
  validate,
  createAppointment
);

/**
 * @route   GET /api/v1/appointments
 */
router.get('/', authorize('customer'), getMyAppointments);

/**
 * @route   GET /api/v1/provider/appointments
 */
router.get('/provider', authorize('provider'), getProviderAppointments);

/**
 * @route   GET /api/v1/appointments/:id
 */
router.get('/:id', getAppointment);

/**
 * @route   PATCH /api/v1/appointments/:id/confirm
 */
router.patch('/:id/confirm', authorize('provider'), confirmAppointment);

/**
 * @route   PATCH /api/v1/appointments/:id/complete
 */
router.patch('/:id/complete', authorize('provider'), completeAppointment);

/**
 * @route   PATCH /api/v1/appointments/:id/cancel
 */
router.patch('/:id/cancel', cancelAppointment);

/**
 * @route   PATCH /api/v1/appointments/:id/reschedule
 */
router.patch(
  '/:id/reschedule',
  authorize('customer'),
  [
    check('startTime', 'Valid new start time is required').isISO8601()
  ],
  validate,
  rescheduleAppointment
);

module.exports = router;
