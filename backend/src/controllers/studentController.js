const Student = require('../models/Student');
const Allocation = require('../models/Allocation');

const EMAIL_REGEX = /^\S+@\S+\.\S+$/;
const CNIC_REGEX = /^\d{5}-?\d{7}-?\d{1}$/;

/**
 * Escapes regex special characters so user search strings cannot break RegExp.
 */
const escapeRegex = (text) => text.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');

/**
 * Validates and normalizes incoming student form fields for create and update.
 */
const validateStudentPayload = (body) => {
  const { fullName, email, phoneNumber, cnic, address, registrationDate } = body;

  if (!fullName || !email || !phoneNumber || !cnic || !address) {
    return { error: 'Full name, email, phone number, CNIC, and address are required.' };
  }

  const trimmedName = fullName.trim();
  const normalizedEmail = email.trim().toLowerCase();
  const trimmedPhone = phoneNumber.trim();
  const trimmedCnic = cnic.trim();
  const trimmedAddress = address.trim();

  if (trimmedName.length < 2) {
    return { error: 'Full name must be at least 2 characters.' };
  }
  if (!EMAIL_REGEX.test(normalizedEmail)) {
    return { error: 'Please enter a valid email address.' };
  }
  if (trimmedPhone.length < 7) {
    return { error: 'Phone number must be at least 7 characters.' };
  }
  if (!CNIC_REGEX.test(trimmedCnic)) {
    return { error: 'CNIC must contain 13 digits (e.g., 35202-1234567-1).' };
  }

  let parsedDate = new Date();
  if (registrationDate) {
    parsedDate = new Date(registrationDate);
    if (Number.isNaN(parsedDate.getTime())) {
      return { error: 'Please provide a valid registration date.' };
    }
  }

  return {
    data: {
      fullName: trimmedName,
      email: normalizedEmail,
      phoneNumber: trimmedPhone,
      cnic: trimmedCnic,
      address: trimmedAddress,
      registrationDate: parsedDate,
    },
  };
};

/**
 * @desc    Get all students (supports ?search= by fullName or email)
 * @route   GET /api/students
 * @access  Private
 */
const getStudents = async (req, res, next) => {
  try {
    const search = req.query.search ? req.query.search.trim() : '';
    const filter = {};

    if (search) {
      const safePattern = new RegExp(escapeRegex(search), 'i');
      filter.$or = [{ fullName: safePattern }, { email: safePattern }];
    }

    const students = await Student.find(filter).sort({ createdAt: -1 });
    return res.status(200).json(students);
  } catch (error) {
    return next(error);
  }
};

/**
 * @desc    Get single student by ID
 * @route   GET /api/students/:id
 * @access  Private
 */
const getStudentById = async (req, res, next) => {
  try {
    const student = await Student.findById(req.params.id);
    if (!student) {
      return res.status(404).json({ message: 'Student not found.' });
    }
    return res.status(200).json(student);
  } catch (error) {
    return next(error);
  }
};

/**
 * @desc    Create a new student
 * @route   POST /api/students
 * @access  Private
 */
const createStudent = async (req, res, next) => {
  try {
    const { data, error } = validateStudentPayload(req.body);
    if (error) {
      return res.status(400).json({ message: error });
    }

    const duplicate = await Student.findOne({
      $or: [{ email: data.email }, { cnic: data.cnic }],
    });

    if (duplicate) {
      const field = duplicate.email === data.email ? 'email address' : 'CNIC';
      return res.status(409).json({ message: `A student with this ${field} already exists.` });
    }

    const student = await Student.create(data);
    return res.status(201).json({
      message: 'Student added successfully.',
      student,
    });
  } catch (error) {
    return next(error);
  }
};

/**
 * @desc    Update an existing student
 * @route   PUT /api/students/:id
 * @access  Private
 */
const updateStudent = async (req, res, next) => {
  try {
    const existingStudent = await Student.findById(req.params.id);
    if (!existingStudent) {
      return res.status(404).json({ message: 'Student not found.' });
    }

    const { data, error } = validateStudentPayload(req.body);
    if (error) {
      return res.status(400).json({ message: error });
    }

    const duplicate = await Student.findOne({
      _id: { $ne: existingStudent._id },
      $or: [{ email: data.email }, { cnic: data.cnic }],
    });

    if (duplicate) {
      const field = duplicate.email === data.email ? 'email address' : 'CNIC';
      return res.status(409).json({ message: `Another student already uses this ${field}.` });
    }

    Object.assign(existingStudent, data);
    const updatedStudent = await existingStudent.save();

    return res.status(200).json({
      message: 'Student updated successfully.',
      student: updatedStudent,
    });
  } catch (error) {
    return next(error);
  }
};

/**
 * @desc    Delete a student (blocked if student has an active room allocation)
 * @route   DELETE /api/students/:id
 * @access  Private
 */
const deleteStudent = async (req, res, next) => {
  try {
    const student = await Student.findById(req.params.id);
    if (!student) {
      return res.status(404).json({ message: 'Student not found.' });
    }

    const activeAllocation = await Allocation.exists({
      student: student._id,
      status: 'Active',
    });

    if (activeAllocation) {
      return res.status(400).json({
        message: 'Cannot delete this student while they have an active room allocation. Release their room first.',
      });
    }

    await student.deleteOne();
    return res.status(200).json({ message: 'Student deleted successfully.' });
  } catch (error) {
    return next(error);
  }
};

module.exports = {
  getStudents,
  getStudentById,
  createStudent,
  updateStudent,
  deleteStudent,
};
