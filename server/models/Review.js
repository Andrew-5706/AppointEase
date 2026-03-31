const mongoose = require('mongoose');

const ReviewSchema = new mongoose.Schema({
  customerId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true
  },
  serviceId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Service',
    required: true
  },
  providerId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true
  },
  appointmentId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Appointment',
    required: true,
    unique: true // One review per appointment
  },
  rating: {
    type: Number,
    required: [true, 'Please add a rating between 1 and 5'],
    min: 1,
    max: 5
  },
  comment: {
    type: String,
    required: [true, 'Please add a comment'],
    maxlength: 500
  }
}, {
  timestamps: true
});

// Prevent user from submitting more than one review per appointment
ReviewSchema.index({ appointmentId: 1 }, { unique: true });

// Static method to get avg rating and save
ReviewSchema.statics.getAverageRating = async function(serviceId) {
  const obj = await this.aggregate([
    {
      $match: { serviceId: serviceId }
    },
    {
      $group: {
        _id: '$serviceId',
        averageRating: { $avg: '$rating' },
        numberOfReviews: { $sum: 1 }
      }
    }
  ]);

  try {
    if (obj.length > 0) {
      await this.model('Service').findByIdAndUpdate(serviceId, {
        averageRating: obj[0].averageRating.toFixed(1),
        numberOfReviews: obj[0].numberOfReviews
      });
    } else {
      await this.model('Service').findByIdAndUpdate(serviceId, {
        averageRating: 0,
        numberOfReviews: 0
      });
    }
  } catch (err) {
    console.error(err);
  }
};

// Call getAverageRating after save
ReviewSchema.post('save', async function() {
  await this.constructor.getAverageRating(this.serviceId);
});

// Call getAverageRating before remove
ReviewSchema.pre('remove', async function() {
  await this.constructor.getAverageRating(this.serviceId);
});

module.exports = mongoose.model('Review', ReviewSchema);
