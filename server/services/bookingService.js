const mongoose = require('mongoose');
const Appointment = require('../models/Appointment');
const Service = require('../models/Service');

/**
 * Atomic booking service with conflict detection
 */
exports.bookAppointment = async ({ customerId, serviceId, startTime }) => {
  const session = await mongoose.startSession();
  session.startTransaction();

  try {
    // 1. Validate service
    const service = await Service.findById(serviceId).session(session);
    if (!service || !service.isActive) {
      throw { statusCode: 404, message: 'Service not found or inactive' };
    }

    const start = new Date(startTime);
    const end = new Date(start.getTime() + service.durationMinutes * 60000);

    // 2. Validate startTime is in the future
    if (start <= new Date()) {
      throw { statusCode: 400, message: 'Appointment must be in the future' };
    }

    // 3. Validate against availability window
    const dayOfWeek = start.getDay();
    const window = service.availability.find(a => a.dayOfWeek === dayOfWeek);

    if (!window) {
      throw { statusCode: 400, message: 'Provider does not work on this day' };
    }

    const [availStartH, availStartM] = window.startTime.split(':').map(Number);
    const [availEndH, availEndM] = window.endTime.split(':').map(Number);

    const windowStart = new Date(start);
    windowStart.setHours(availStartH, availStartM, 0, 0);

    const windowEnd = new Date(start);
    windowEnd.setHours(availEndH, availEndM, 0, 0);

    if (start < windowStart || end > windowEnd) {
      throw { statusCode: 400, message: 'Requested time is outside availability window' };
    }

    // 4. Check for blocked dates
    const isBlocked = service.blockedDates.some(bd => {
      const d = new Date(bd);
      return d.getFullYear() === start.getFullYear() &&
             d.getMonth() === start.getMonth() &&
             d.getDate() === start.getDate();
    });

    if (isBlocked) {
      throw { statusCode: 400, message: 'The selected date is blocked by the provider' };
    }

    // 5. Conflict Detection (Atomic)
    // Find any existing appointment for the same provider with status pending or confirmed
    // that overlaps with the requested time range.
    const conflict = await Appointment.findOne({
      providerId: service.providerId,
      status: { $in: ['pending', 'confirmed'] },
      $or: [
        { startTime: { $lt: end }, endTime: { $gt: start } }
      ]
    }).session(session);

    if (conflict) {
      throw { statusCode: 409, message: 'This slot has just been taken. Please choose another time.' };
    }

    // 6. Create Appointment
    const appointment = new Appointment({
      customerId,
      providerId: service.providerId,
      serviceId,
      startTime: start,
      endTime: end,
      status: 'pending',
      statusHistory: [{
        status: 'pending',
        changedBy: customerId,
        timestamp: new Date()
      }]
    });

    await appointment.save({ session });

    await session.commitTransaction();
    return appointment;

  } catch (error) {
    await session.abortTransaction();
    throw error;
  } finally {
    session.endSession();
  }
};
