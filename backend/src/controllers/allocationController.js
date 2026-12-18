const mongoose = require('mongoose');
const Allocation = require('../models/Allocation');
const Student = require('../models/Student');
const Room = require('../models/Room');

/**
 * Decrements a room's occupiedBeds safely (never below 0) and updates status.
 * Used when releasing, deleting, or rolling back an Active allocation.
 */
const decrementRoomOccupancy = async (roomId) => {
  const room = await Room.findById(roomId);
  if (!room) return null;

  room.occupiedBeds = Math.max(0, room.occupiedBeds - 1);
  room.status = room.occupiedBeds >= room.totalCapacity ? 'Full' : 'Available';
  await room.save();
  return room;
};

/**
 * @desc    Get all room allocations (supports optional ?status=Active|Released)
 * @route   GET /api/allocations
 * @access  Private
 */
const getAllocations = async (req, res, next) => {
  try {
    const filter = {};
    if (req.query.status === 'Active' || req.query.status === 'Released') {
      filter.status = req.query.status;
    }

    const allocations = await Allocation.find(filter)
      .populate('student', 'fullName email phoneNumber cnic')
      .populate('room', 'roomNumber roomType totalCapacity occupiedBeds monthlyFee status')
      .sort({ createdAt: -1 });

    return res.status(200).json(allocations);
  } catch (error) {
    return next(error);
  }
};

/**
 * @desc    Allocate a room to a student while enforcing capacity & duplicate rules
 * @route   POST /api/allocations
 * @access  Private
 */
const createAllocation = async (req, res, next) => {
  try {
    const { studentId, roomId, allocationDate, monthlyFee } = req.body;

    if (!studentId || !roomId) {
      return res.status(400).json({ message: 'Please select both a student and a room.' });
    }

    if (!mongoose.Types.ObjectId.isValid(studentId) || !mongoose.Types.ObjectId.isValid(roomId)) {
      return res.status(400).json({ message: 'Invalid student or room ID.' });
    }

    const [student, room] = await Promise.all([
      Student.findById(studentId),
      Room.findById(roomId),
    ]);

    if (!student) {
      return res.status(404).json({ message: 'Selected student not found.' });
    }
    if (!room) {
      return res.status(404).json({ message: 'Selected room not found.' });
    }

    const existingActive = await Allocation.findOne({
      student: studentId,
      status: 'Active',
    });
    if (existingActive) {
      return res.status(400).json({
        message: `${student.fullName} already has an active room allocation.`,
      });
    }

    let parsedDate = new Date();
    if (allocationDate) {
      parsedDate = new Date(allocationDate);
      if (Number.isNaN(parsedDate.getTime())) {
        return res.status(400).json({ message: 'Please enter a valid allocation date.' });
      }
    }

    const resolvedFee =
      monthlyFee !== undefined && monthlyFee !== '' ? Number(monthlyFee) : room.monthlyFee;
    if (!Number.isFinite(resolvedFee) || resolvedFee < 0) {
      return res.status(400).json({ message: 'Monthly fee must be a valid non-negative number.' });
    }

    // Atomically reserve one bed only if occupiedBeds < totalCapacity.
    // This avoids standalone-MongoDB transaction limitations while preventing over-allocation.
    const updatedRoom = await Room.findOneAndUpdate(
      {
        _id: roomId,
        $expr: { $lt: ['$occupiedBeds', '$totalCapacity'] },
      },
      { $inc: { occupiedBeds: 1 } },
      { new: true }
    );

    if (!updatedRoom) {
      return res.status(400).json({
        message: `Room ${room.roomNumber} is already at full capacity.`,
      });
    }

    updatedRoom.status =
      updatedRoom.occupiedBeds >= updatedRoom.totalCapacity ? 'Full' : 'Available';
    await updatedRoom.save();

    let allocation;
    try {
      allocation = await Allocation.create({
        student: studentId,
        room: roomId,
        allocationDate: parsedDate,
        monthlyFee: resolvedFee,
        status: 'Active',
      });
    } catch (createError) {
      await decrementRoomOccupancy(roomId);
      throw createError;
    }

    const populatedAllocation = await Allocation.findById(allocation._id)
      .populate('student', 'fullName email phoneNumber cnic')
      .populate('room', 'roomNumber roomType totalCapacity occupiedBeds monthlyFee status');

    return res.status(201).json({
      message: `Room ${updatedRoom.roomNumber} allocated to ${student.fullName}.`,
      allocation: populatedAllocation,
    });
  } catch (error) {
    return next(error);
  }
};

/**
 * @desc    Release an active room allocation and decrement room occupancy
 * @route   PUT /api/allocations/:id/release
 * @access  Private
 */
const releaseAllocation = async (req, res, next) => {
  try {
    const allocation = await Allocation.findById(req.params.id);
    if (!allocation) {
      return res.status(404).json({ message: 'Allocation record not found.' });
    }

    if (allocation.status === 'Released') {
      return res.status(400).json({ message: 'This allocation has already been released.' });
    }

    allocation.status = 'Released';
    allocation.releasedAt = new Date();
    await allocation.save();

    await decrementRoomOccupancy(allocation.room);

    const updatedAllocation = await Allocation.findById(allocation._id)
      .populate('student', 'fullName email phoneNumber cnic')
      .populate('room', 'roomNumber roomType totalCapacity occupiedBeds monthlyFee status');

    return res.status(200).json({
      message: 'Room allocation released and bed capacity updated.',
      allocation: updatedAllocation,
    });
  } catch (error) {
    return next(error);
  }
};

/**
 * @desc    Delete an allocation record (updates room occupancy if it was Active)
 * @route   DELETE /api/allocations/:id
 * @access  Private
 */
const deleteAllocation = async (req, res, next) => {
  try {
    const allocation = await Allocation.findById(req.params.id);
    if (!allocation) {
      return res.status(404).json({ message: 'Allocation record not found.' });
    }

    if (allocation.status === 'Active') {
      await decrementRoomOccupancy(allocation.room);
    }

    await allocation.deleteOne();
    return res.status(200).json({ message: 'Allocation record deleted successfully.' });
  } catch (error) {
    return next(error);
  }
};

module.exports = {
  getAllocations,
  createAllocation,
  releaseAllocation,
  deleteAllocation,
};
