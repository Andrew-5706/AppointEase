const Service = require('../models/Service');
const Appointment = require('../models/Appointment');

/**
 * @desc    Create new service
 * @route   POST /api/v1/services
 * @access  Private/Provider
 */
exports.createService = async (req, res, next) => {
  try {
    // Add providerId to req.body
    req.body.providerId = req.user.id;

    const { availability } = req.body;

    // Check for overlapping availability windows on the same day
    if (availability && availability.length > 0) {
      const dayMap = {};
      for (const slot of availability) {
        if (!dayMap[slot.dayOfWeek]) {
          dayMap[slot.dayOfWeek] = [];
        }

        const start = slot.startTime;
        const end = slot.endTime;

        // Simple overlap check (HH:mm string comparison works for same length strings)
        for (const existing of dayMap[slot.dayOfWeek]) {
          if ((start >= existing.start && start < existing.end) ||
              (end > existing.start && end <= existing.end) ||
              (start <= existing.start && end >= existing.end)) {
            return res.status(400).json({
              success: false,
              message: `Overlapping availability for day ${slot.dayOfWeek}`
            });
          }
        }
        dayMap[slot.dayOfWeek].push({ start, end });
      }
    }

    const service = await Service.create(req.body);

    res.status(201).json({
      success: true,
      data: service
    });
  } catch (err) {
    next(err);
  }
};

/**
 * @desc    Get all services
 * @route   GET /api/v1/services
 * @access  Public
 */
exports.getServices = async (req, res, next) => {
  try {
    let query;

    // Copy req.query
    const reqQuery = { ...req.query };

    // Fields to exclude
    const removeFields = ['select', 'sort', 'page', 'limit', 'search'];

    // Loop over removeFields and delete them from reqQuery
    removeFields.forEach(param => delete reqQuery[param]);

    // Create query string
    let queryStr = JSON.stringify(reqQuery);

    // Create operators ($gt, $gte, etc)
    queryStr = queryStr.replace(/\b(gt|gte|lt|lte|in)\b/g, match => `$${match}`);

    // Finding resource
    query = Service.find(JSON.parse(queryStr)).where({ isActive: true });

    // Search by name
    if (req.query.search) {
      query = query.find({ name: { $regex: req.query.search, $options: 'i' } });
    }

    // Select Fields
    if (req.query.select) {
      const fields = req.query.select.split(',').join(' ');
      query = query.select(fields);
    }

    // Sort
    if (req.query.sort) {
      const sortBy = req.query.sort.split(',').join(' ');
      query = query.sort(sortBy);
    } else {
      query = query.sort('-createdAt');
    }

    // Pagination
    const page = parseInt(req.query.page, 10) || 1;
    const limit = parseInt(req.query.limit, 10) || 10;
    const startIndex = (page - 1) * limit;
    const endIndex = page * limit;
    const total = await Service.countDocuments({ ...JSON.parse(queryStr), isActive: true });

    query = query.skip(startIndex).limit(limit);

    // Populate provider
    query = query.populate({
      path: 'providerId',
      select: 'name profilePhoto'
    });

    // Executing query
    const services = await query;

    // Pagination result
    const pagination = {};

    if (endIndex < total) {
      pagination.next = {
        page: page + 1,
        limit
      };
    }

    if (startIndex > 0) {
      pagination.prev = {
        page: page - 1,
        limit
      };
    }

    res.status(200).json({
      success: true,
      count: services.length,
      pagination,
      data: services
    });
  } catch (err) {
    next(err);
  }
};

/**
 * @desc    Get single service
 * @route   GET /api/v1/services/:id
 * @access  Public
 */
exports.getService = async (req, res, next) => {
  try {
    const service = await Service.findById(req.params.id).populate({
      path: 'providerId',
      select: 'name profilePhoto'
    });

    if (!service || !service.isActive) {
      return res.status(404).json({
        success: false,
        message: 'Service not found'
      });
    }

    res.status(200).json({
      success: true,
      data: service
    });
  } catch (err) {
    next(err);
  }
};

/**
 * @desc    Update service
 * @route   PUT /api/v1/services/:id
 * @access  Private/Provider
 */
exports.updateService = async (req, res, next) => {
  try {
    let service = await Service.findById(req.params.id);

    if (!service) {
      return res.status(404).json({
        success: false,
        message: 'Service not found'
      });
    }

    // Make sure user is service owner
    if (service.providerId.toString() !== req.user.id && req.user.role !== 'admin') {
      return res.status(401).json({
        success: false,
        message: 'User not authorized to update this service'
      });
    }

    service = await Service.findByIdAndUpdate(req.params.id, req.body, {
      new: true,
      runValidators: true
    });

    res.status(200).json({
      success: true,
      data: service
    });
  } catch (err) {
    next(err);
  }
};

/**
 * @desc    Soft delete service
 * @route   DELETE /api/v1/services/:id
 * @access  Private/Provider
 */
exports.deleteService = async (req, res, next) => {
  try {
    const service = await Service.findById(req.params.id);

    if (!service) {
      return res.status(404).json({
        success: false,
        message: 'Service not found'
      });
    }

    // Make sure user is service owner
    if (service.providerId.toString() !== req.user.id && req.user.role !== 'admin') {
      return res.status(401).json({
        success: false,
        message: 'User not authorized to delete this service'
      });
    }

    // Soft delete
    service.isActive = false;
    await service.save();

    res.status(200).json({
      success: true,
      data: {}
    });
  } catch (err) {
    next(err);
  }
};

/**
 * @desc    Block specific dates for service
 * @route   PATCH /api/v1/services/:id/block
 * @access  Private/Provider
 */
exports.blockDates = async (req, res, next) => {
  try {
    const { dates } = req.body; // Array of date strings

    if (!dates || !Array.isArray(dates)) {
      return res.status(400).json({
        success: false,
        message: 'Please provide an array of dates'
      });
    }

    let service = await Service.findById(req.params.id);

    if (!service) {
      return res.status(404).json({
        success: false,
        message: 'Service not found'
      });
    }

    // Ownership check
    if (service.providerId.toString() !== req.user.id && req.user.role !== 'admin') {
      return res.status(401).json({
        success: false,
        message: 'User not authorized'
      });
    }

    // Add dates to blockedDates array (avoid duplicates)
    dates.forEach(date => {
      const d = new Date(date);
      if (!service.blockedDates.some(bd => bd.getTime() === d.getTime())) {
        service.blockedDates.push(d);
      }
    });

    await service.save();

    res.status(200).json({
      success: true,
      data: service
    });
  } catch (err) {
    next(err);
  }
};

/**
 * @desc    Get available slots for a service on a specific date
 * @route   GET /api/v1/services/:id/slots?date=YYYY-MM-DD
 * @access  Public
 */
exports.getAvailableSlots = async (req, res, next) => {
  try {
    const { date } = req.query;

    if (!date) {
      return res.status(400).json({ success: false, message: 'Please provide a date' });
    }

    const service = await Service.findById(req.params.id);
    if (!service || !service.isActive) {
      return res.status(404).json({ success: false, message: 'Service not found' });
    }

    const requestedDate = new Date(date);
    requestedDate.setHours(0, 0, 0, 0);

    // Check if date is blocked
    const isBlocked = service.blockedDates.some(bd => {
      const d = new Date(bd);
      d.setHours(0, 0, 0, 0);
      return d.getTime() === requestedDate.getTime();
    });

    if (isBlocked) {
      return res.status(200).json({ success: true, data: [] });
    }

    // Get day of week (0-6)
    const dayOfWeek = requestedDate.getDay();

    // Get availability for this day
    const dayAvailability = service.availability.filter(a => a.dayOfWeek === dayOfWeek);
    if (dayAvailability.length === 0) {
      return res.status(200).json({ success: true, data: [] });
    }

    // Get existing appointments for this date
    const startOfDay = new Date(requestedDate);
    const endOfDay = new Date(requestedDate);
    endOfDay.setHours(23, 59, 59, 999);

    const appointments = await Appointment.find({
      serviceId: service._id,
      startTime: { $gte: startOfDay, $lte: endOfDay },
      status: { $ne: 'cancelled' }
    });

    const slots = [];
    const duration = service.durationMinutes;

    dayAvailability.forEach(window => {
      const [startHour, startMin] = window.startTime.split(':').map(Number);
      const [endHour, endMin] = window.endTime.split(':').map(Number);

      let current = new Date(requestedDate);
      current.setHours(startHour, startMin, 0, 0);

      const windowEnd = new Date(requestedDate);
      windowEnd.setHours(endHour, endMin, 0, 0);

      while (new Date(current.getTime() + duration * 60000) <= windowEnd) {
        const slotStart = new Date(current);
        const slotEnd = new Date(current.getTime() + duration * 60000);

        // Check if slot is booked
        const isBooked = appointments.some(app => {
          return (slotStart >= app.startTime && slotStart < app.endTime) ||
                 (slotEnd > app.startTime && slotEnd <= app.endTime);
        });

        slots.push({
          startTime: slotStart.toISOString(),
          endTime: slotEnd.toISOString(),
          available: !isBooked
        });

        // Increment current by duration
        current = new Date(current.getTime() + duration * 60000);
      }
    });

    res.status(200).json({
      success: true,
      data: slots
    });
  } catch (err) {
    next(err);
  }
};
