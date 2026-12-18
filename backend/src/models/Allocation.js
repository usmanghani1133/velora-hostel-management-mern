const mongoose = require('mongoose');

const allocationSchema = new mongoose.Schema(
  {
    student: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Student',
      required: [true, 'Student is required'],
    },
    room: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Room',
      required: [true, 'Room is required'],
    },
    allocationDate: {
      type: Date,
      required: [true, 'Allocation date is required'],
      default: Date.now,
    },
    monthlyFee: {
      type: Number,
      required: [true, 'Monthly fee is required'],
      min: [0, 'Monthly fee cannot be negative'],
    },
    status: {
      type: String,
      enum: ['Active', 'Released'],
      default: 'Active',
    },
    releasedAt: {
      type: Date,
      default: null,
    },
  },
  {
    timestamps: true,
  }
);

// Prevent duplicate Active allocations for the same student at the database level
// while still allowing historical Released allocations.
allocationSchema.index(
  { student: 1 },
  {
    unique: true,
    partialFilterExpression: { status: 'Active' },
  }
);

module.exports = mongoose.model('Allocation', allocationSchema);
