const Room = require('../models/Room');
const Allocation = require('../models/Allocation');

const VALID_ROOM_TYPES = ['Single', 'Double', 'Triple', 'Shared'];

/**
 * Calculates room status consistently from bed occupancy and capacity.
 */
const computeRoomStatus = (occupiedBeds, totalCapacity) => {
  return occupiedBeds >= totalCapacity ? 'Full' : 'Available';
};

/**
 * Validates incoming room fields for create and update requests.
 */
const validateRoomPayload = (body) => {
  const { roomNumber, roomType, totalCapacity, monthlyFee } = body;

  if (!roomNumber || !roomType || totalCapacity === undefined || totalCapacity === '' || monthlyFee === undefined || monthlyFee === '') {
    return { error: 'Room number, room type, total capacity, and monthly fee are required.' };
  }

  const trimmedNumber = String(roomNumber).trim();
  const parsedCapacity = Number(totalCapacity);
  const parsedFee = Number(monthlyFee);

  if (!trimmedNumber) {
    return { error: 'Room number cannot be empty.' };
  }
  if (!VALID_ROOM_TYPES.includes(roomType)) {
    return { error: 'Room type must be Single, Double, Triple, or Shared.' };
  }
  if (!Number.isInteger(parsedCapacity) || parsedCapacity < 1 || parsedCapacity > 20) {
    return { error: 'Total capacity must be a whole number between 1 and 20.' };
  }
  if (!Number.isFinite(parsedFee) || parsedFee < 0) {
    return { error: 'Monthly fee must be a valid non-negative number.' };
  }

  return {
    data: {
      roomNumber: trimmedNumber,
      roomType,
      totalCapacity: parsedCapacity,
      monthlyFee: parsedFee,
    },
  };
};

/**
 * @desc    Get all rooms sorted by room number
 * @route   GET /api/rooms
 * @access  Private
 */
const getRooms = async (req, res, next) => {
  try {
    const rooms = await Room.find().sort({ roomNumber: 1 });
    return res.status(200).json(rooms);
  } catch (error) {
    return next(error);
  }
};

/**
 * @desc    Get single room by ID
 * @route   GET /api/rooms/:id
 * @access  Private
 */
const getRoomById = async (req, res, next) => {
  try {
    const room = await Room.findById(req.params.id);
    if (!room) {
      return res.status(404).json({ message: 'Room not found.' });
    }
    return res.status(200).json(room);
  } catch (error) {
    return next(error);
  }
};

/**
 * @desc    Create a new hostel room
 * @route   POST /api/rooms
 * @access  Private
 */
const createRoom = async (req, res, next) => {
  try {
    const { data, error } = validateRoomPayload(req.body);
    if (error) {
      return res.status(400).json({ message: error });
    }

    const existingRoom = await Room.findOne({ roomNumber: data.roomNumber });
    if (existingRoom) {
      return res.status(409).json({ message: `Room ${data.roomNumber} already exists.` });
    }

    const room = await Room.create({
      ...data,
      occupiedBeds: 0,
      status: 'Available',
    });

    return res.status(201).json({
      message: 'Room added successfully.',
      room,
    });
  } catch (error) {
    return next(error);
  }
};

/**
 * @desc    Update room details and synchronize status
 * @route   PUT /api/rooms/:id
 * @access  Private
 */
const updateRoom = async (req, res, next) => {
  try {
    const room = await Room.findById(req.params.id);
    if (!room) {
      return res.status(404).json({ message: 'Room not found.' });
    }

    const { data, error } = validateRoomPayload(req.body);
    if (error) {
      return res.status(400).json({ message: error });
    }

    if (data.totalCapacity < room.occupiedBeds) {
      return res.status(400).json({
        message: `Cannot set capacity to ${data.totalCapacity} because ${room.occupiedBeds} bed(s) are currently occupied.`,
      });
    }

    const duplicate = await Room.findOne({
      _id: { $ne: room._id },
      roomNumber: data.roomNumber,
    });
    if (duplicate) {
      return res.status(409).json({ message: `Another room already uses number ${data.roomNumber}.` });
    }

    room.roomNumber = data.roomNumber;
    room.roomType = data.roomType;
    room.totalCapacity = data.totalCapacity;
    room.monthlyFee = data.monthlyFee;
    room.status = computeRoomStatus(room.occupiedBeds, room.totalCapacity);

    const updatedRoom = await room.save();
    return res.status(200).json({
      message: 'Room updated successfully.',
      room: updatedRoom,
    });
  } catch (error) {
    return next(error);
  }
};

/**
 * @desc    Delete a room (blocked if room has active allocations)
 * @route   DELETE /api/rooms/:id
 * @access  Private
 */
const deleteRoom = async (req, res, next) => {
  try {
    const room = await Room.findById(req.params.id);
    if (!room) {
      return res.status(404).json({ message: 'Room not found.' });
    }

    const hasActiveAllocation = await Allocation.exists({
      room: room._id,
      status: 'Active',
    });

    if (room.occupiedBeds > 0 || hasActiveAllocation) {
      return res.status(400).json({
        message: 'Cannot delete a room that has active allocations. Release occupied beds first.',
      });
    }

    await room.deleteOne();
    return res.status(200).json({ message: 'Room deleted successfully.' });
  } catch (error) {
    return next(error);
  }
};

module.exports = {
  getRooms,
  getRoomById,
  createRoom,
  updateRoom,
  deleteRoom,
};
