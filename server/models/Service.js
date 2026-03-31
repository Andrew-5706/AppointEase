const mongoose = require('mongoose');

const AvailabilitySchema = new mongoose.Schema({
  dayOfWeek: {
    type: Number,
    required: true,
    min: 0,
    max: 6 // 0 = Sunday, 1 = Monday, etc.
  },
  startTime: {
    type: String,
    required: true, // Format: "HH:mm"
  },
  endTime: {
    type: String,
    required: true, // Format: "HH:mm"
  }
}, { _id: false });

const ServiceSchema = new mongoose.Schema({
  providerId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true
  },
  name: {
    type: String,
    required: [true, 'Please add a service name'],
    trim: true
  },
  description: {
    type: String,
    required: [true, 'Please add a description']
  },
  category: {
    type: String,
    required: [true, 'Please add a category'],
    enum: [
      'Health',
      'Wellness',
      'Education',
      'Beauty',
      'Consulting',
      'Fitness',
      'Other'
    ]
  },
  durationMinutes: {
    type: Number,
    required: [true, 'Please add duration in minutes'],
    enum: [15, 30, 45, 60, 90, 120, 180, 240]
  },
  price: {
    type: Number,
    required: [true, 'Please add a price']
  },
  currency: {
    type: String,
    default: 'USD'
  },
  availability: [AvailabilitySchema],
  blockedDates: [
    {
      type: Date
    }
  ],
  isActive: {
    type: Boolean,
    default: true
  }
}, {
  timestamps: true
});

// Index for fast provider-scoped queries
ServiceSchema.index({ providerId: 1 });

module.exports = mongoose.model('Service', ServiceSchema);
