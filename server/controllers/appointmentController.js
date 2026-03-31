const Appointment = require('../models/Appointment');
const Service = require('../models/Service');
const { bookAppointment } = require('../services/bookingService');
const eventEmitter = require('../utils/eventEmitter');
const mongoose = require('mongoose');

/**
 * @desc    Book a new appointment
 * @route   POST /api/v1/appointments
 * @access  Private/Customer
 */
exports.createAppointment = async (req, res, next) => {
  try {
    const { serviceId, startTime } = req.body;

    const appointment = await bookAppointment({
      customerId: req.user.id,
      serviceId,
      startTime
    });

    // Populate for notification
    const populatedAppointment = await Appointment.findById(appointment._id)
      .populate('customerId', 'name email')
      .populate('providerId', 'name email')
      .populate('serviceId', 'name');

    // Emit event
    eventEmitter.emit('appointment:created', populatedAppointment);

    res.status(201).json({
      success: true,
      data: appointment
    });
  } catch (err) {
    if (err.statusCode) {
      return res.status(err.statusCode).json({
        success: false,
        message: err.message
      });
    }
    next(err);
  }
};

/**
 * @desc    Confirm appointment
 * @route   PATCH /api/v1/appointments/:id/confirm
 * @access  Private/Provider
 */
exports.confirmAppointment = async (req, res, next) => {
  try {
    const appointment = await Appointment.findById(req.params.id)
      .populate('customerId', 'name email')
      .populate('providerId', 'name email')
      .populate('serviceId', 'name');

    if (!appointment) {
      return res.status(404).json({ success: false, message: 'Appointment not found' });
    }

    if (appointment.providerId._id.toString() !== req.user.id && req.user.role !== 'admin') {
      return res.status(401).json({ success: false, message: 'Not authorized' });
    }

    appointment.status = 'confirmed';
    appointment.statusHistory.push({
      status: 'confirmed',
      changedBy: req.user.id,
      timestamp: new Date()
    });

    await appointment.save();

    // Emit event
    eventEmitter.emit('appointment:confirmed', appointment);

    res.status(200).json({
      success: true,
      data: appointment
    });
  } catch (err) {
    next(err);
  }
};

/**
 * @desc    Complete appointment
 * @route   PATCH /api/v1/appointments/:id/complete
 * @access  Private/Provider
 */
exports.completeAppointment = async (req, res, next) => {
  try {
    const appointment = await Appointment.findById(req.params.id)
      .populate('customerId', 'name email')
      .populate('serviceId', 'name');

    if (!appointment) {
      return res.status(404).json({ success: false, message: 'Appointment not found' });
    }

    if (appointment.providerId.toString() !== req.user.id && req.user.role !== 'admin') {
      return res.status(401).json({ success: false, message: 'Not authorized' });
    }

    appointment.status = 'completed';
    appointment.statusHistory.push({
      status: 'completed',
      changedBy: req.user.id,
      timestamp: new Date()
    });

    if (req.body.providerNotes) {
      appointment.providerNotes = req.body.providerNotes;
    }

    await appointment.save();

    // Emit event
    eventEmitter.emit('appointment:completed', appointment);

    res.status(200).json({
      success: true,
      data: appointment
    });
  } catch (err) {
    next(err);
  }
};

/**
 * @desc    Cancel appointment
 * @route   PATCH /api/v1/appointments/:id/cancel
 * @access  Private
 */
exports.cancelAppointment = async (req, res, next) => {
  try {
    const appointment = await Appointment.findById(req.params.id)
      .populate('customerId', 'name email')
      .populate('providerId', 'name email')
      .populate('serviceId', 'name');

    if (!appointment) {
      return res.status(404).json({ success: false, message: 'Appointment not found' });
    }

    const isCustomer = appointment.customerId._id.toString() === req.user.id;
    const isProvider = appointment.providerId._id.toString() === req.user.id;

    if (!isCustomer && !isProvider && req.user.role !== 'admin') {
      return res.status(401).json({ success: false, message: 'Not authorized' });
    }

    if (isCustomer && req.user.role !== 'admin') {
      const now = new Date();
      const leadTime = (appointment.startTime - now) / (1000 * 60 * 60);
      if (leadTime < 1) {
        return res.status(400).json({
          success: false,
          message: 'Appointments must be cancelled at least 1 hour in advance'
        });
      }
    }

    appointment.status = 'cancelled';
    appointment.cancellationReason = req.body.reason || 'Cancelled by user';
    appointment.statusHistory.push({
      status: 'cancelled',
      changedBy: req.user.id,
      timestamp: new Date()
    });

    await appointment.save();

    // Emit event
    eventEmitter.emit('appointment:cancelled', appointment);

    res.status(200).json({
      success: true,
      data: appointment
    });
  } catch (err) {
    next(err);
  }
};

/**
 * @desc    Get all appointments for logged in customer
 * @route   GET /api/v1/appointments
 * @access  Private/Customer
 */
exports.getMyAppointments = async (req, res, next) => {
  try {
    const appointments = await Appointment.find({ customerId: req.user.id })
      .populate({
        path: 'serviceId',
        select: 'name price durationMinutes'
      })
      .populate({
        path: 'providerId',
        select: 'name profilePhoto'
      })
      .sort('-startTime');

    res.status(200).json({
      success: true,
      count: appointments.length,
      data: appointments
    });
  } catch (err) {
    next(err);
  }
};

/**
 * @desc    Get single appointment
 * @route   GET /api/v1/appointments/:id
 * @access  Private
 */
exports.getAppointment = async (req, res, next) => {
  try {
    const appointment = await Appointment.findById(req.params.id)
      .populate('serviceId')
      .populate('providerId', 'name email profilePhoto')
      .populate('customerId', 'name email profilePhoto');

    if (!appointment) {
      return res.status(404).json({ success: false, message: 'Appointment not found' });
    }

    if (
      appointment.customerId._id.toString() !== req.user.id &&
      appointment.providerId._id.toString() !== req.user.id &&
      req.user.role !== 'admin'
    ) {
      return res.status(401).json({ success: false, message: 'Not authorized' });
    }

    res.status(200).json({
      success: true,
      data: appointment
    });
  } catch (err) {
    next(err);
  }
};

/**
 * @desc    Reschedule appointment
 * @route   PATCH /api/v1/appointments/:id/reschedule
 * @access  Private/Customer
 */
exports.rescheduleAppointment = async (req, res, next) => {
  const session = await mongoose.startSession();
  session.startTransaction();
  try {
    const appointment = await Appointment.findById(req.params.id).session(session);

    if (!appointment) {
      return res.status(404).json({ success: false, message: 'Appointment not found' });
    }

    if (appointment.customerId.toString() !== req.user.id && req.user.role !== 'admin') {
      return res.status(401).json({ success: false, message: 'Not authorized' });
    }

    appointment.status = 'cancelled';
    appointment.cancellationReason = 'Rescheduled';
    appointment.statusHistory.push({
      status: 'cancelled',
      changedBy: req.user.id,
      timestamp: new Date()
    });
    await appointment.save({ session });

    const newAppointment = await bookAppointment({
      customerId: req.user.id,
      serviceId: appointment.serviceId,
      startTime: req.body.startTime
    });

    await session.commitTransaction();

    // Populate and emit for the new appointment
    const populatedApt = await Appointment.findById(newAppointment._id)
      .populate('customerId', 'name email')
      .populate('providerId', 'name email')
      .populate('serviceId', 'name');
    eventEmitter.emit('appointment:created', populatedApt);

    res.status(200).json({
      success: true,
      data: newAppointment
    });
  } catch (err) {
    await session.abortTransaction();
    if (err.statusCode) {
      return res.status(err.statusCode).json({ success: false, message: err.message });
    }
    next(err);
  } finally {
    session.endSession();
  }
};

/**
 * @desc    Get all appointments for provider
 * @route   GET /api/v1/provider/appointments
 * @access  Private/Provider
 */
exports.getProviderAppointments = async (req, res, next) => {
  try {
    const appointments = await Appointment.find({ providerId: req.user.id })
      .populate({
        path: 'serviceId',
        select: 'name'
      })
      .populate({
        path: 'customerId',
        select: 'name profilePhoto phone'
      })
      .sort('startTime');

    res.status(200).json({
      success: true,
      count: appointments.length,
      data: appointments
    });
  } catch (err) {
    next(err);
  }
};
