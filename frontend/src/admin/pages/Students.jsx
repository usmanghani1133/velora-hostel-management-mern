import { useEffect, useState } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { AnimatePresence, motion, useReducedMotion } from 'framer-motion';
import Sidebar from '../components/Sidebar';
import AdminHeader from '../components/AdminHeader';
import {
  createStudent,
  deleteStudent,
  formatDate,
  getAllocations,
  getInitials,
  getStudents,
  toDateInputValue,
  updateStudent,
} from '../../services/api';

const EMAIL_REGEX = /^\S+@\S+\.\S+$/;
const CNIC_REGEX = /^\d{5}-?\d{7}-?\d{1}$/;

const EMPTY_FORM = {
  fullName: '',
  email: '',
  phoneNumber: '',
  cnic: '',
  address: '',
  registrationDate: toDateInputValue(),
};

function Students() {
  const location = useLocation();
  const navigate = useNavigate();
  const shouldReduceMotion = useReducedMotion();

  const [students, setStudents] = useState([]);
  const [activeAllocByStudent, setActiveAllocByStudent] = useState({});
  const [searchTerm, setSearchTerm] = useState('');
  const [allocationFilter, setAllocationFilter] = useState('all');
  const [sortBy, setSortBy] = useState('newest');
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');

  // Modal states
  const [showFormModal, setShowFormModal] = useState(false);
  const [editingId, setEditingId] = useState(null);
  const [formData, setFormData] = useState(EMPTY_FORM);
  const [formError, setFormError] = useState('');
  const [submitting, setSubmitting] = useState(false);

  const [viewTarget, setViewTarget] = useState(null);
  const [deleteTarget, setDeleteTarget] = useState(null);
  const [deleting, setDeleting] = useState(false);

  const fetchStudentsAndAllocations = async (search = searchTerm) => {
    setLoading(true);
    setError('');
    try {
      const [studentList, activeAllocations] = await Promise.all([
        getStudents(search),
        getAllocations('Active'),
      ]);

      const allocMap = {};
      activeAllocations.forEach((alloc) => {
        if (alloc.student?._id) {
          allocMap[alloc.student._id] = alloc;
        }
      });

      setStudents(studentList);
      setActiveAllocByStudent(allocMap);
    } catch (err) {
      setError(err.message || 'Failed to load students.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    const timer = setTimeout(() => {
      fetchStudentsAndAllocations(searchTerm);
    }, 250);
    return () => clearTimeout(timer);
  }, [searchTerm]);

  useEffect(() => {
    if (location.state?.openModal) {
      openAddModal();
      navigate(location.pathname, { replace: true, state: null });
    }
  }, [location.state, location.pathname, navigate]);

  useEffect(() => {
    const handleKeyDown = (event) => {
      if (event.key !== 'Escape') return;
      if (showFormModal && !submitting) setShowFormModal(false);
      if (viewTarget) setViewTarget(null);
      if (deleteTarget && !deleting) setDeleteTarget(null);
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [showFormModal, submitting, viewTarget, deleteTarget, deleting]);

  const openAddModal = () => {
    setEditingId(null);
    setFormData({ ...EMPTY_FORM, registrationDate: toDateInputValue() });
    setFormError('');
    setShowFormModal(true);
  };

  const openEditModal = (student) => {
    setEditingId(student._id);
    setFormData({
      fullName: student.fullName || '',
      email: student.email || '',
      phoneNumber: student.phoneNumber || '',
      cnic: student.cnic || '',
      address: student.address || '',
      registrationDate: toDateInputValue(student.registrationDate),
    });
    setFormError('');
    setShowFormModal(true);
  };

  const closeFormModal = () => {
    if (submitting) return;
    setShowFormModal(false);
    setFormError('');
  };

  const handleFieldChange = (event) => {
    const { name, value } = event.target;
    setFormData((prev) => ({ ...prev, [name]: value }));
    if (formError) setFormError('');
  };

  const validateStudentForm = () => {
    if (
      !formData.fullName.trim() ||
      !formData.email.trim() ||
      !formData.phoneNumber.trim() ||
      !formData.cnic.trim() ||
      !formData.address.trim() ||
      !formData.registrationDate
    ) {
      return 'All fields are required.';
    }
    if (formData.fullName.trim().length < 2) {
      return 'Full name must be at least 2 characters.';
    }
    if (!EMAIL_REGEX.test(formData.email.trim())) {
      return 'Please enter a valid email address.';
    }
    if (formData.phoneNumber.trim().length < 7) {
      return 'Phone number must be at least 7 digits.';
    }
    if (!CNIC_REGEX.test(formData.cnic.trim())) {
      return 'CNIC must be 13 digits (e.g., 35202-1234567-1).';
    }
    return '';
  };

  const handleFormSubmit = async (event) => {
    event.preventDefault();
    const validationMsg = validateStudentForm();
    if (validationMsg) {
      setFormError(validationMsg);
      return;
    }

    setSubmitting(true);
    setFormError('');
    setSuccess('');
    setError('');

    try {
      const payload = {
        fullName: formData.fullName.trim(),
        email: formData.email.trim(),
        phoneNumber: formData.phoneNumber.trim(),
        cnic: formData.cnic.trim(),
        address: formData.address.trim(),
        registrationDate: formData.registrationDate,
      };

      if (editingId) {
        const res = await updateStudent(editingId, payload);
        setSuccess(res.message || 'Student updated successfully.');
      } else {
        const res = await createStudent(payload);
        setSuccess(res.message || 'Student added successfully.');
      }

      setShowFormModal(false);
      await fetchStudentsAndAllocations(searchTerm);
    } catch (err) {
      setFormError(err.message || 'Could not save student.');
    } finally {
      setSubmitting(false);
    }
  };

  const handleConfirmDelete = async () => {
    if (!deleteTarget) return;
    setDeleting(true);
    setError('');
    setSuccess('');

    try {
      const res = await deleteStudent(deleteTarget._id);
      setSuccess(res.message || 'Student deleted successfully.');
      setDeleteTarget(null);
      await fetchStudentsAndAllocations(searchTerm);
    } catch (err) {
      setError(err.message || 'Could not delete student.');
      setDeleteTarget(null);
    } finally {
      setDeleting(false);
    }
  };

  const allocatedCount = students.filter((student) => Boolean(activeAllocByStudent[student._id])).length;
  const unassignedCount = Math.max(0, students.length - allocatedCount);

  const filteredStudents = students.filter((student) => {
    const isAllocated = Boolean(activeAllocByStudent[student._id]);
    if (allocationFilter === 'allocated') return isAllocated;
    if (allocationFilter === 'unallocated') return !isAllocated;
    return true;
  });

  const sortedStudents = [...filteredStudents].sort((a, b) => {
    if (sortBy === 'name-asc') return a.fullName.localeCompare(b.fullName);
    if (sortBy === 'name-desc') return b.fullName.localeCompare(a.fullName);
    return (
      new Date(b.createdAt || b.registrationDate) - new Date(a.createdAt || a.registrationDate)
    );
  });

  const workspaceMotion = shouldReduceMotion
    ? {}
    : {
        initial: { opacity: 0, y: 10 },
        animate: { opacity: 1, y: 0 },
        transition: { duration: 0.28, ease: [0.22, 1, 0.36, 1] },
      };

  const backdropMotion = shouldReduceMotion
    ? {}
    : {
        initial: { opacity: 0 },
        animate: { opacity: 1 },
        exit: { opacity: 0 },
        transition: { duration: 0.18 },
      };

  const dialogMotion = shouldReduceMotion
    ? {}
    : {
        initial: { opacity: 0, y: 10, scale: 0.98 },
        animate: { opacity: 1, y: 0, scale: 1 },
        exit: { opacity: 0, y: 8, scale: 0.98 },
        transition: { duration: 0.2, ease: [0.22, 1, 0.36, 1] },
      };

  const hasActiveFilter = Boolean(searchTerm) || allocationFilter !== 'all';

  return (
    <div className="admin-shell">
      <Sidebar />

      <main className="admin-main">
        <AdminHeader
          title="Student Management"
          breadcrumb="Students"
          subtitle="Add, view, search, filter, edit, and manage registered hostel residents."
          actions={
            <button type="button" className="btn btn-navy btn-sm px-3" onClick={openAddModal}>
              + Add Student
            </button>
          }
        />

        <motion.div className="admin-workspace-content" {...workspaceMotion}>
          {success && (
            <div className="velora-alert velora-alert-success" role="alert">
              <span>{success}</span>
              <button
                type="button"
                className="btn-close btn-sm"
                aria-label="Close"
                onClick={() => setSuccess('')}
              />
            </div>
          )}

          {error && (
            <div className="velora-alert velora-alert-danger" role="alert">
              <span>{error}</span>
              <button
                type="button"
                className="btn-close btn-sm"
                aria-label="Close"
                onClick={() => setError('')}
              />
            </div>
          )}

          {/* Monochrome Summary Strip */}
          <div className="d-flex flex-wrap gap-2 mb-3">
            <span className="velora-pill velora-pill-brand tabular-nums">
              Total: {students.length}
            </span>
            <span className="velora-pill velora-pill-brand tabular-nums">
              Allocated: {allocatedCount}
            </span>
            <span className="velora-pill velora-pill-brand tabular-nums">
              Unassigned: {unassignedCount}
            </span>
          </div>

          {/* Search, Status Filter & Sort Toolbar */}
          <div className="velora-toolbar-card">
            <div className="row g-3 align-items-center">
              <div className="col-lg-5">
                <div className="velora-search-input-wrap">
                  <svg
                    className="velora-search-icon"
                    width="16"
                    height="16"
                    viewBox="0 0 24 24"
                    fill="none"
                    stroke="currentColor"
                    strokeWidth="2"
                    aria-hidden="true"
                  >
                    <circle cx="11" cy="11" r="8" />
                    <line x1="21" y1="21" x2="16.65" y2="16.65" />
                  </svg>
                  <input
                    type="search"
                    className="form-control velora-input velora-search-input"
                    placeholder="Search students by name or email..."
                    value={searchTerm}
                    onChange={(e) => setSearchTerm(e.target.value)}
                    aria-label="Search students by name or email"
                  />
                </div>
              </div>

              <div className="col-sm-6 col-lg-3">
                <select
                  className="form-select velora-input"
                  value={sortBy}
                  onChange={(e) => setSortBy(e.target.value)}
                  aria-label="Sort students"
                >
                  <option value="newest">Sort: Newest First</option>
                  <option value="name-asc">Sort: Name (A&ndash;Z)</option>
                  <option value="name-desc">Sort: Name (Z&ndash;A)</option>
                </select>
              </div>

              <div className="col-sm-6 col-lg-4 d-flex flex-wrap justify-content-lg-end align-items-center gap-2">
                {['all', 'allocated', 'unallocated'].map((status) => (
                  <button
                    key={status}
                    type="button"
                    className={`velora-filter-pill ${
                      allocationFilter === status ? 'active' : ''
                    }`}
                    onClick={() => setAllocationFilter(status)}
                  >
                    {status === 'all' ? 'All' : status === 'allocated' ? 'Allocated' : 'Unassigned'}
                  </button>
                ))}
                {hasActiveFilter && (
                  <button
                    type="button"
                    className="btn btn-sm btn-outline-navy"
                    onClick={() => {
                      setSearchTerm('');
                      setAllocationFilter('all');
                    }}
                  >
                    Clear
                  </button>
                )}
              </div>
            </div>
          </div>

          {/* Students Table */}
          <div className="velora-card">
            <div className="velora-card-header">
              <h5 className="fw-bold mb-0">Resident Directory</h5>
              <span className="velora-pill velora-pill-brand tabular-nums">
                {sortedStudents.length} Student{sortedStudents.length === 1 ? '' : 's'}
              </span>
            </div>

            <div className="table-responsive">
              <table className="table velora-table">
                <thead>
                  <tr>
                    <th>Student</th>
                    <th>Phone</th>
                    <th>CNIC</th>
                    <th>Room Status</th>
                    <th>Registered</th>
                    <th className="text-end">Actions</th>
                  </tr>
                </thead>
                <tbody>
                  {loading ? (
                    [1, 2, 3, 4].map((idx) => (
                      <tr key={idx}>
                        <td colSpan="6">
                          <div className="velora-skeleton" style={{ height: 22, width: '100%' }} />
                        </td>
                      </tr>
                    ))
                  ) : sortedStudents.length === 0 ? (
                    <tr>
                      <td colSpan="6">
                        <div className="velora-empty-state">
                          <div className="velora-empty-icon" aria-hidden="true">
                            <svg
                              width="24"
                              height="24"
                              viewBox="0 0 24 24"
                              fill="none"
                              stroke="currentColor"
                              strokeWidth="2"
                            >
                              <path d="M16 21v-2a4 4 0 0 0-4-4H6a4 4 0 0 0-4 4v2" />
                              <circle cx="9" cy="7" r="4" />
                            </svg>
                          </div>
                          <h6 className="fw-bold mb-1">
                            {hasActiveFilter ? 'No Matching Students' : 'No Students Added Yet'}
                          </h6>
                          <p className="text-secondary small mb-3">
                            {hasActiveFilter
                              ? 'Try adjusting your search query or room allocation filter.'
                              : 'Register your first student to start allocating hostel rooms.'}
                          </p>
                          {hasActiveFilter ? (
                            <button
                              type="button"
                              className="btn btn-sm btn-outline-navy"
                              onClick={() => {
                                setSearchTerm('');
                                setAllocationFilter('all');
                              }}
                            >
                              Reset Filters
                            </button>
                          ) : (
                            <button
                              type="button"
                              className="btn btn-sm btn-navy"
                              onClick={openAddModal}
                            >
                              + Add First Student
                            </button>
                          )}
                        </div>
                      </td>
                    </tr>
                  ) : (
                    sortedStudents.map((student) => {
                      const activeAlloc = activeAllocByStudent[student._id];
                      return (
                        <tr key={student._id}>
                          <td>
                            <div className="d-flex align-items-center gap-2">
                              <span className="velora-avatar" aria-hidden="true">
                                {getInitials(student.fullName)}
                              </span>
                              <div>
                                <div className="fw-semibold">{student.fullName}</div>
                                <small className="text-secondary">{student.email}</small>
                              </div>
                            </div>
                          </td>
                          <td className="tabular-nums">{student.phoneNumber}</td>
                          <td>
                            <span className="velora-cnic-badge">{student.cnic}</span>
                          </td>
                          <td>
                            {activeAlloc?.room ? (
                              <span className="velora-status-badge velora-status-success">
                                Room {activeAlloc.room.roomNumber}
                              </span>
                            ) : (
                              <span className="velora-status-badge velora-status-muted">
                                Unassigned
                              </span>
                            )}
                          </td>
                          <td className="text-secondary tabular-nums">
                            {formatDate(student.registrationDate)}
                          </td>
                          <td className="text-end text-nowrap">
                            <button
                              type="button"
                              className="btn btn-sm btn-soft-primary me-2"
                              onClick={() => setViewTarget(student)}
                            >
                              View
                            </button>
                            <button
                              type="button"
                              className="btn btn-sm btn-outline-navy me-2"
                              onClick={() => openEditModal(student)}
                            >
                              Edit
                            </button>
                            <button
                              type="button"
                              className="btn btn-sm btn-soft-danger"
                              onClick={() => setDeleteTarget(student)}
                            >
                              Delete
                            </button>
                          </td>
                        </tr>
                      );
                    })
                  )}
                </tbody>
              </table>
            </div>
          </div>
        </motion.div>
      </main>

      {/* View Student Details Modal */}
      <AnimatePresence>
        {viewTarget && (
          <motion.div
            key="view-student-modal"
            className="modal show d-block velora-modal-backdrop"
            tabIndex="-1"
            role="dialog"
            aria-modal="true"
            onClick={(e) => {
              if (e.target === e.currentTarget) setViewTarget(null);
            }}
            {...backdropMotion}
          >
            <motion.div className="modal-dialog modal-lg modal-dialog-centered" {...dialogMotion}>
              <div className="modal-content velora-modal-content">
                <div className="modal-header velora-modal-header">
                  <div className="d-flex align-items-center gap-3">
                    <span className="velora-avatar" aria-hidden="true">
                      {getInitials(viewTarget.fullName)}
                    </span>
                    <div>
                      <h5 className="modal-title fw-bold mb-0">{viewTarget.fullName}</h5>
                      <small className="text-secondary">{viewTarget.email}</small>
                    </div>
                  </div>
                  <button
                    type="button"
                    className="btn-close"
                    aria-label="Close"
                    onClick={() => setViewTarget(null)}
                  />
                </div>

                <div className="modal-body velora-modal-body">
                  <div className="velora-detail-grid mb-3">
                    <div className="velora-detail-item">
                      <div className="velora-detail-label">Phone Number</div>
                      <div className="fw-semibold tabular-nums">{viewTarget.phoneNumber}</div>
                    </div>
                    <div className="velora-detail-item">
                      <div className="velora-detail-label">CNIC</div>
                      <div className="fw-semibold tabular-nums">{viewTarget.cnic}</div>
                    </div>
                    <div className="velora-detail-item">
                      <div className="velora-detail-label">Registration Date</div>
                      <div className="fw-semibold tabular-nums">
                        {formatDate(viewTarget.registrationDate)}
                      </div>
                    </div>
                    <div className="velora-detail-item">
                      <div className="velora-detail-label">Current Room</div>
                      <div className="fw-semibold">
                        {activeAllocByStudent[viewTarget._id]?.room ? (
                          <span className="velora-status-badge velora-status-success">
                            Room {activeAllocByStudent[viewTarget._id].room.roomNumber} (
                            {activeAllocByStudent[viewTarget._id].room.roomType})
                          </span>
                        ) : (
                          <span className="velora-status-badge velora-status-muted">
                            Not allocated yet
                          </span>
                        )}
                      </div>
                    </div>
                  </div>

                  <div className="velora-detail-item">
                    <div className="velora-detail-label">Residential Address</div>
                    <div className="fw-medium">{viewTarget.address}</div>
                  </div>
                </div>

                <div className="modal-footer velora-modal-footer justify-content-between">
                  <Link to="/allocations" className="btn btn-sm btn-soft-primary">
                    Manage Room Allocation
                  </Link>
                  <div className="d-flex gap-2">
                    <button
                      type="button"
                      className="btn btn-outline-navy btn-sm"
                      onClick={() => {
                        const target = viewTarget;
                        setViewTarget(null);
                        openEditModal(target);
                      }}
                    >
                      Edit Profile
                    </button>
                    <button
                      type="button"
                      className="btn btn-navy btn-sm"
                      onClick={() => setViewTarget(null)}
                    >
                      Close
                    </button>
                  </div>
                </div>
              </div>
            </motion.div>
          </motion.div>
        )}

        {/* Add / Edit Student Modal */}
        {showFormModal && (
          <motion.div
            key="form-student-modal"
            className="modal show d-block velora-modal-backdrop"
            tabIndex="-1"
            role="dialog"
            aria-modal="true"
            onClick={(e) => {
              if (e.target === e.currentTarget) closeFormModal();
            }}
            {...backdropMotion}
          >
            <motion.div className="modal-dialog modal-lg modal-dialog-centered" {...dialogMotion}>
              <div className="modal-content velora-modal-content">
                <div className="modal-header velora-modal-header">
                  <h5 className="modal-title fw-bold">
                    {editingId ? 'Edit Student Record' : 'Add New Student'}
                  </h5>
                  <button
                    type="button"
                    className="btn-close"
                    aria-label="Close"
                    onClick={closeFormModal}
                  />
                </div>

                <form onSubmit={handleFormSubmit} noValidate>
                  <div className="modal-body velora-modal-body">
                    {formError && (
                      <div className="velora-alert velora-alert-danger py-2" role="alert">
                        <span>{formError}</span>
                      </div>
                    )}

                    <div className="row g-3">
                      <div className="col-md-6">
                        <label htmlFor="studentFullName" className="velora-label">
                          Full Name <span className="text-danger">*</span>
                        </label>
                        <input
                          id="studentFullName"
                          type="text"
                          name="fullName"
                          className="form-control velora-input"
                          placeholder="e.g., Ali Raza"
                          value={formData.fullName}
                          onChange={handleFieldChange}
                          required
                        />
                      </div>

                      <div className="col-md-6">
                        <label htmlFor="studentEmail" className="velora-label">
                          Email Address <span className="text-danger">*</span>
                        </label>
                        <input
                          id="studentEmail"
                          type="email"
                          name="email"
                          className="form-control velora-input"
                          placeholder="e.g., ali.raza@student.edu"
                          value={formData.email}
                          onChange={handleFieldChange}
                          required
                        />
                      </div>

                      <div className="col-md-6">
                        <label htmlFor="studentPhone" className="velora-label">
                          Phone Number <span className="text-danger">*</span>
                        </label>
                        <input
                          id="studentPhone"
                          type="text"
                          name="phoneNumber"
                          className="form-control velora-input"
                          placeholder="e.g., 0300-1234567"
                          value={formData.phoneNumber}
                          onChange={handleFieldChange}
                          required
                        />
                      </div>

                      <div className="col-md-6">
                        <label htmlFor="studentCnic" className="velora-label">
                          CNIC <span className="text-danger">*</span>
                        </label>
                        <input
                          id="studentCnic"
                          type="text"
                          name="cnic"
                          className="form-control velora-input"
                          placeholder="e.g., 35202-1234567-1"
                          value={formData.cnic}
                          onChange={handleFieldChange}
                          required
                        />
                      </div>

                      <div className="col-md-8">
                        <label htmlFor="studentAddress" className="velora-label">
                          Address <span className="text-danger">*</span>
                        </label>
                        <input
                          id="studentAddress"
                          type="text"
                          name="address"
                          className="form-control velora-input"
                          placeholder="House #, Street, City"
                          value={formData.address}
                          onChange={handleFieldChange}
                          required
                        />
                      </div>

                      <div className="col-md-4">
                        <label htmlFor="studentRegDate" className="velora-label">
                          Registration Date <span className="text-danger">*</span>
                        </label>
                        <input
                          id="studentRegDate"
                          type="date"
                          name="registrationDate"
                          className="form-control velora-input"
                          value={formData.registrationDate}
                          onChange={handleFieldChange}
                          required
                        />
                      </div>
                    </div>
                  </div>

                  <div className="modal-footer velora-modal-footer">
                    <button
                      type="button"
                      className="btn btn-outline-navy"
                      onClick={closeFormModal}
                      disabled={submitting}
                    >
                      Cancel
                    </button>
                    <button type="submit" className="btn btn-navy" disabled={submitting}>
                      {submitting
                        ? 'Saving...'
                        : editingId
                        ? 'Update Student'
                        : 'Save Student'}
                    </button>
                  </div>
                </form>
              </div>
            </motion.div>
          </motion.div>
        )}

        {/* Delete Confirmation Modal */}
        {deleteTarget && (
          <motion.div
            key="delete-student-modal"
            className="modal show d-block velora-modal-backdrop"
            tabIndex="-1"
            role="dialog"
            aria-modal="true"
            onClick={(e) => {
              if (e.target === e.currentTarget && !deleting) setDeleteTarget(null);
            }}
            {...backdropMotion}
          >
            <motion.div className="modal-dialog modal-dialog-centered" {...dialogMotion}>
              <div className="modal-content velora-modal-content">
                <div className="modal-header velora-modal-header">
                  <h5 className="modal-title fw-bold text-danger">Confirm Student Deletion</h5>
                  <button
                    type="button"
                    className="btn-close"
                    aria-label="Close"
                    onClick={() => !deleting && setDeleteTarget(null)}
                  />
                </div>
                <div className="modal-body velora-modal-body">
                  Are you sure you want to delete <strong>{deleteTarget.fullName}</strong> (
                  {deleteTarget.email})? This action cannot be undone.
                  {activeAllocByStudent[deleteTarget._id] && (
                    <div className="velora-alert velora-alert-info mt-3 mb-0 py-2 small">
                      <span>
                        Note: This student currently has an active allocation in Room{' '}
                        {activeAllocByStudent[deleteTarget._id].room?.roomNumber}. Deletion will be
                        blocked until their room is released.
                      </span>
                    </div>
                  )}
                </div>
                <div className="modal-footer velora-modal-footer">
                  <button
                    type="button"
                    className="btn btn-outline-navy"
                    onClick={() => setDeleteTarget(null)}
                    disabled={deleting}
                  >
                    Cancel
                  </button>
                  <button
                    type="button"
                    className="btn btn-danger"
                    onClick={handleConfirmDelete}
                    disabled={deleting}
                  >
                    {deleting ? 'Deleting...' : 'Delete Student'}
                  </button>
                </div>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}

export default Students;
