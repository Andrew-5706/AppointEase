/**
 * Generate time slots for a given availability window
 * @param {Date} date - The base date
 * @param {string} startTime - "HH:mm"
 * @param {string} endTime - "HH:mm"
 * @param {number} duration - Minutes
 * @returns {Array} List of slot objects { startTime, endTime }
 */
exports.generateTimeSlots = (date, startTime, endTime, duration) => {
  const slots = [];
  const [startHour, startMin] = startTime.split(':').map(Number);
  const [endHour, endMin] = endTime.split(':').map(Number);

  let current = new Date(date);
  current.setHours(startHour, startMin, 0, 0);

  const windowEnd = new Date(date);
  windowEnd.setHours(endHour, endMin, 0, 0);

  // While there is enough time for at least one full duration slot
  while (new Date(current.getTime() + duration * 60000) <= windowEnd) {
    const slotStart = new Date(current);
    const slotEnd = new Date(current.getTime() + duration * 60000);

    slots.push({
      startTime: slotStart,
      endTime: slotEnd
    });

    // Move to next slot
    current = new Date(current.getTime() + duration * 60000);
  }

  return slots;
};
