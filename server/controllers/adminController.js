const User = require('../models/User');
const Appointment = require('../models/Appointment');
const Service = require('../models/Service');

/**
 * @desc    Get all users
 * @route   GET /api/v1/admin/users
 * @access  Private/Admin
 */
exports.getUsers = async (req, res, next) => {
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
    query = User.find(JSON.parse(queryStr));

    // Search by name or email
    if (req.query.search) {
      query = query.find({
        $or: [
          { name: { $regex: req.query.search, $options: 'i' } },
          { email: { $regex: req.query.search, $options: 'i' } }
        ]
      });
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
    const limit = parseInt(req.query.limit, 10) || 20;
    const startIndex = (page - 1) * limit;
    const total = await User.countDocuments(JSON.parse(queryStr));

    query = query.skip(startIndex).limit(limit);

    // Executing query
    const users = await query;

    res.status(200).json({
      success: true,
      count: users.length,
      total,
      data: users
    });
  } catch (err) {
    next(err);
  }
};

/**
 * @desc    Toggle user active status
 * @route   PATCH /api/v1/admin/users/:id/status
 * @access  Private/Admin
 */
exports.toggleUserStatus = async (req, res, next) => {
  try {
    const user = await User.findById(req.params.id).select('+isActive');

    if (!user) {
      return res.status(404).json({ success: false, message: 'User not found' });
    }

    user.isActive = !user.isActive;
    await user.save();

    res.status(200).json({
      success: true,
      data: user
    });
  } catch (err) {
    next(err);
  }
};

/**
 * @desc    Get all appointments (platform-wide)
 * @route   GET /api/v1/admin/appointments
 * @access  Private/Admin
 */
exports.getAllAppointments = async (req, res, next) => {
  try {
    let query;
    const reqQuery = { ...req.query };
    const removeFields = ['select', 'sort', 'page', 'limit'];
    removeFields.forEach(param => delete reqQuery[param]);

    let queryStr = JSON.stringify(reqQuery);
    queryStr = queryStr.replace(/\b(gt|gte|lt|lte|in)\b/g, match => `$${match}`);

    query = Appointment.find(JSON.parse(queryStr))
      .populate('customerId', 'name email')
      .populate('providerId', 'name email')
      .populate('serviceId', 'name');

    // Sort
    if (req.query.sort) {
      const sortBy = req.query.sort.split(',').join(' ');
      query = query.sort(sortBy);
    } else {
      query = query.sort('-startTime');
    }

    // Pagination
    const page = parseInt(req.query.page, 10) || 1;
    const limit = parseInt(req.query.limit, 10) || 20;
    const startIndex = (page - 1) * limit;
    const total = await Appointment.countDocuments(JSON.parse(queryStr));

    query = query.skip(startIndex).limit(limit);

    const appointments = await query;

    res.status(200).json({
      success: true,
      count: appointments.length,
      total,
      data: appointments
    });
  } catch (err) {
    next(err);
  }
};

/**
 * @desc    Get aggregate stats
 * @route   GET /api/v1/admin/stats
 * @access  Private/Admin
 */
exports.getStats = async (req, res, next) => {
  try {
    const totalUsers = await User.countDocuments();
    const usersByRole = await User.aggregate([
      { $group: { _id: '$role', count: { $sum: 1 } } }
    ]);

    const totalAppointments = await Appointment.countDocuments();
    const appointmentsByStatus = await Appointment.aggregate([
      { $group: { _id: '$status', count: { $sum: 1 } } }
    ]);

    // Last 7 days appointments
    const last7Days = new Date();
    last7Days.setDate(last7Days.getDate() - 7);
    const recentAppointments = await Appointment.countDocuments({
      createdAt: { $gte: last7Days }
    });

    const cancelledCount = await Appointment.countDocuments({ status: 'cancelled' });
    const cancellationRate = totalAppointments > 0 ? (cancelledCount / totalAppointments) * 100 : 0;

    res.status(200).json({
      success: true,
      data: {
        users: {
          total: totalUsers,
          byRole: usersByRole
        },
        appointments: {
          total: totalAppointments,
          byStatus: appointmentsByStatus,
          recent7Days: recentAppointments,
          cancellationRate: cancellationRate.toFixed(2) + '%'
        }
      }
    });
  } catch (err) {
    next(err);
  }
};
