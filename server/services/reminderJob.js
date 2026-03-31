const cron = require('node-cron');
const Appointment = require('../models/Appointment');
const eventEmitter = require('../utils/eventEmitter');

/**
 * Initialize automated reminder job
 */
const initReminderJob = () => {
  // Schedule job to run every hour at minute 0
  cron.schedule('0 * * * *', async () => {
    console.log(`[${new Date().toISOString()}] Starting reminder job execution...`);

    try {
      const now = new Date();
      const next24hStart = new Date(now.getTime() + 23 * 60 * 60 * 1000);
      const next24hEnd = new Date(now.getTime() + 24 * 60 * 60 * 1000);

      // Find confirmed appointments starting in 23-24 hours that haven't received a reminder
      const appointments = await Appointment.find({
        status: 'confirmed',
        reminderSent: false,
        startTime: {
          $gte: next24hStart,
          $lte: next24hEnd
        }
      })
      .populate('customerId', 'name email')
      .populate('providerId', 'name email')
      .populate('serviceId', 'name');

      console.log(`Found ${appointments.length} appointments requiring reminders.`);

      for (const appointment of appointments) {
        try {
          // Emit reminder event
          eventEmitter.emit('appointment:reminder', appointment);

          // Mark as sent
          appointment.reminderSent = true;
          await appointment.save();

          console.log(`Reminder sent for appointment: ${appointment._id}`);
        } catch (err) {
          console.error(`Error sending reminder for ${appointment._id}:`, err.message);
        }
      }

      console.log(`[${new Date().toISOString()}] Reminder job completed successfully.`);
    } catch (error) {
      console.error(`[${new Date().toISOString()}] Reminder job failed:`, error.message);
    }
  });
};

module.exports = initReminderJob;
