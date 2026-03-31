const eventEmitter = require('../utils/eventEmitter');
const sendEmail = require('./emailService');
const Notification = require('../models/Notification');

/**
 * Initialize all notification event listeners
 */
const initNotifications = () => {

  // 1. Appointment Created
  eventEmitter.on('appointment:created', async (appointment) => {
    // To Customer (Email)
    await sendEmail({
      email: appointment.customerId.email,
      subject: 'Booking Confirmation - AppointEase',
      html: `
        <h1>Booking Confirmation</h1>
        <p>Hello ${appointment.customerId.name},</p>
        <p>Your booking for <strong>${appointment.serviceId.name}</strong> has been received and is pending confirmation.</p>
        <p><strong>Date:</strong> ${new Date(appointment.startTime).toLocaleDateString()}</p>
        <p><strong>Time:</strong> ${new Date(appointment.startTime).toLocaleTimeString()}</p>
        <p>We will notify you once the provider confirms the appointment.</p>
      `
    });

    // To Provider (Email + In-App)
    await sendEmail({
      email: appointment.providerId.email,
      subject: 'New Booking Alert - AppointEase',
      html: `
        <h1>New Booking Request</h1>
        <p>Hello ${appointment.providerId.name},</p>
        <p>You have a new booking request for <strong>${appointment.serviceId.name}</strong> from ${appointment.customerId.name}.</p>
        <p>Please log in to your dashboard to confirm or decline the request.</p>
      `
    });

    await Notification.create({
      userId: appointment.providerId._id,
      message: `New booking request for ${appointment.serviceId.name} from ${appointment.customerId.name}`,
      type: 'info',
      relatedAppointmentId: appointment._id
    });
  });

  // 2. Appointment Confirmed
  eventEmitter.on('appointment:confirmed', async (appointment) => {
    // To Customer (Email + In-App)
    await sendEmail({
      email: appointment.customerId.email,
      subject: 'Booking Confirmed! - AppointEase',
      html: `
        <h1>Your Booking is Confirmed</h1>
        <p>Hello ${appointment.customerId.name},</p>
        <p>Great news! Your appointment for <strong>${appointment.serviceId.name}</strong> has been confirmed by the provider.</p>
        <p>See you on ${new Date(appointment.startTime).toLocaleString()}.</p>
      `
    });

    await Notification.create({
      userId: appointment.customerId._id,
      message: `Your appointment for ${appointment.serviceId.name} has been confirmed!`,
      type: 'success',
      relatedAppointmentId: appointment._id
    });
  });

  // 3. Appointment Cancelled
  eventEmitter.on('appointment:cancelled', async (appointment) => {
    const parties = [appointment.customerId, appointment.providerId];

    for (const party of parties) {
      await sendEmail({
        email: party.email,
        subject: 'Appointment Cancelled - AppointEase',
        html: `
          <h1>Appointment Cancellation</h1>
          <p>Hello ${party.name},</p>
          <p>The appointment for <strong>${appointment.serviceId.name}</strong> on ${new Date(appointment.startTime).toLocaleString()} has been cancelled.</p>
          <p><strong>Reason:</strong> ${appointment.cancellationReason || 'Not specified'}</p>
        `
      });

      await Notification.create({
        userId: party._id,
        message: `Appointment for ${appointment.serviceId.name} on ${new Date(appointment.startTime).toLocaleDateString()} was cancelled.`,
        type: 'warning',
        relatedAppointmentId: appointment._id
      });
    }
  });

  // 4. Appointment Completed
  eventEmitter.on('appointment:completed', async (appointment) => {
    await sendEmail({
      email: appointment.customerId.email,
      subject: 'How was your appointment? - AppointEase',
      html: `
        <h1>Appointment Completed</h1>
        <p>Hello ${appointment.customerId.name},</p>
        <p>Your appointment for <strong>${appointment.serviceId.name}</strong> is now complete.</p>
        <p>Thank you for using AppointEase!</p>
      `
    });

    await Notification.create({
      userId: appointment.customerId._id,
      message: `Your appointment for ${appointment.serviceId.name} is complete. Thank you!`,
      type: 'success',
      relatedAppointmentId: appointment._id
    });
  });

  // 5. Reminder
  eventEmitter.on('appointment:reminder', async (appointment) => {
    await sendEmail({
      email: appointment.customerId.email,
      subject: 'Reminder: Upcoming Appointment - AppointEase',
      html: `
        <h1>Don't Forget!</h1>
        <p>Hello ${appointment.customerId.name},</p>
        <p>This is a reminder for your appointment tomorrow for <strong>${appointment.serviceId.name}</strong>.</p>
        <p><strong>Time:</strong> ${new Date(appointment.startTime).toLocaleTimeString()}</p>
      `
    });

    await Notification.create({
      userId: appointment.customerId._id,
      message: `Reminder: You have an appointment for ${appointment.serviceId.name} tomorrow.`,
      type: 'info',
      relatedAppointmentId: appointment._id
    });
  });
};

module.exports = initNotifications;
