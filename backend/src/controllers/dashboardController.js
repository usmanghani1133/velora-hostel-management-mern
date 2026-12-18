const Student = require('../models/Student');
const Room = require('../models/Room');
const Allocation = require('../models/Allocation');

/**
 * @desc    Get real-time hostel statistics and recent records from MongoDB
 * @route   GET /api/dashboard/stats
 * @access  Private
 */
const getDashboardStats = async (req, res, next) => {
  try {
    const [
      totalStudents,
      totalRooms,
      availableRooms,
      occupiedRooms,
      fullRooms,
      activeAllocations,
      bedTotals,
      recentStudents,
      recentAllocations,
    ] = await Promise.all([
      Student.countDocuments(),
      Room.countDocuments(),
      Room.countDocuments({ status: 'Available' }),
      Room.countDocuments({ occupiedBeds: { $gt: 0 } }),
      Room.countDocuments({ status: 'Full' }),
      Allocation.countDocuments({ status: 'Active' }),
      Room.aggregate([
        {
          $group: {
            _id: null,
            totalBeds: { $sum: '$totalCapacity' },
            occupiedBeds: { $sum: '$occupiedBeds' },
          },
        },
      ]),
      Student.find().sort({ createdAt: -1 }).limit(5),
      Allocation.find()
        .populate('student', 'fullName email')
        .populate('room', 'roomNumber roomType')
        .sort({ createdAt: -1 })
        .limit(5),
    ]);

    const beds = bedTotals[0] || { totalBeds: 0, occupiedBeds: 0 };

    return res.status(200).json({
      stats: {
        totalStudents,
        totalRooms,
        availableRooms,
        occupiedRooms,
        fullRooms,
        activeAllocations,
        totalBeds: beds.totalBeds,
        occupiedBeds: beds.occupiedBeds,
      },
      recentStudents,
      recentAllocations,
    });
  } catch (error) {
    return next(error);
  }
};

module.exports = { getDashboardStats };
