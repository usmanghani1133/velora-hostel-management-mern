const mongoose = require('mongoose');

const roomSchema = new mongoose.Schema(
  {
    roomNumber: {
      type: String,
      required: [true, 'Room number is required'],
      unique: true,
      trim: true,
    },
    roomType: {
      type: String,
      required: [true, 'Room type is required'],
      enum: {
        values: ['Single', 'Double', 'Triple', 'Shared'],
        message: 'Room type must be Single, Double, Triple, or Shared',
      },
    },
    totalCapacity: {
      type: Number,
      required: [true, 'Total capacity is required'],
      min: [1, 'Total capacity must be at least 1'],
      max: [20, 'Total capacity cannot exceed 20 beds'],
      validate: {
        validator: Number.isInteger,
        message: 'Total capacity must be a whole number',
      },
    },
    occupiedBeds: {
      type: Number,
      required: true,
      default: 0,
      min: [0, 'Occupied beds cannot be negative'],
    },
    monthlyFee: {
      type: Number,
      required: [true, 'Monthly fee is required'],
      min: [0, 'Monthly fee cannot be negative'],
    },
    status: {
      type: String,
      enum: ['Available', 'Full'],
      default: 'Available',
    },
  },
  {
    timestamps: true,
  }
);

module.exports = mongoose.model('Room', roomSchema);
