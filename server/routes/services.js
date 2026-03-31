const express = require('express');
const {
  createService,
  getServices,
  getService,
  updateService,
  deleteService,
  blockDates
} = require('../controllers/serviceController');
const { check } = require('express-validator');
const validate = require('../middleware/validate');
const authenticate = require('../middleware/authenticate');
const authorize = require('../middleware/authorise');

const router = express.Router();

/**
 * @route   POST /api/v1/services
 */
router.post(
  '/',
  authenticate,
  authorize('provider', 'admin'),
  [
    check('name', 'Name is required').not().isEmpty(),
    check('description', 'Description is required').not().isEmpty(),
    check('category', 'Please provide a valid category').isIn(['Health', 'Wellness', 'Education', 'Beauty', 'Consulting', 'Fitness', 'Other']),
    check('durationMinutes', 'Duration must be 15, 30, 45, 60, 90, 120, 180, or 240').isIn([15, 30, 45, 60, 90, 120, 180, 240]),
    check('price', 'Price is required').isNumeric()
  ],
  validate,
  createService
);

/**
 * @route   GET /api/v1/services
 */
router.get('/', getServices);

/**
 * @route   GET /api/v1/services/:id
 */
router.get('/:id', getService);

/**
 * @route   PUT /api/v1/services/:id
 */
router.put(
  '/:id',
  authenticate,
  authorize('provider', 'admin'),
  updateService
);

/**
 * @route   DELETE /api/v1/services/:id
 */
router.delete(
  '/:id',
  authenticate,
  authorize('provider', 'admin'),
  deleteService
);

/**
 * @route   PATCH /api/v1/services/:id/block
 */
router.patch(
  '/:id/block',
  authenticate,
  authorize('provider', 'admin'),
  blockDates
);

module.exports = router;
