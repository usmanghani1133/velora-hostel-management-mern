import { useEffect, useState } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { AnimatePresence, motion, useReducedMotion } from 'framer-motion';
import Sidebar from '../components/Sidebar';
import AdminHeader from '../components/AdminHeader';
import {
  createRoom,
  deleteRoom,
  formatCurrency,
  formatDate,
  getAllocations,
  getRooms,
  updateRoom,
} from '../../services/api';

const ROOM_TYPES = ['Single', 'Double', 'Triple', 'Shared'];
const DEFAULT_CAPACITY_BY_TYPE = {
  Single: 1,
  Double: 2,
  Triple: 3,
  Shared: 4,
};

const EMPTY_ROOM_FORM = {
  roomNumber: '',
  roomType: 'Single',
  totalCapacity: 1,
  monthlyFee: '',
};

function Rooms() {
  const location = useLocation();
  const navigate = useNavigate();
  const shouldReduceMotion = useReducedMotion();

  const [rooms, setRooms] = useState([]);
  const [allocationsByRoom, setAllocationsByRoom] = useState({});
  const [searchRoom, setSearchRoom] = useState('');
  const [typeFilter, setTypeFilter] = useState('All');
  const [statusFilter, setStatusFilter] = useState('All');
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');

  // Modal states
  const [showFormModal, setShowFormModal] = useState(false);
  const [editingRoom, setEditingRoom] = useState(null);
  const [formData, setFormData] = useState(EMPTY_ROOM_FORM);
  const [formError, setFormError] = useState('');
  const [submitting, setSubmitting] = useState(false);

  const [viewTarget, setViewTarget] = useState(null);
  const [deleteTarget, setDeleteTarget] = useState(null);
  const [deleting, setDeleting] = useState(false);

  const fetchRoomsAndOccupants = async () => {
    setLoading(true);
    setError('');
    try {
      const [roomList, activeAllocations] = await Promise.all([
        getRooms(),
        getAllocations('Active'),
      ]);

      const byRoom = {};
      activeAllocations.forEach((alloc) => {
        if (alloc.room?._id) {
          if (!byRoom[alloc.room._id]) byRoom[alloc.room._id] = [];
          byRoom[alloc.room._id].push(alloc);
        }
      });

      setRooms(roomList);
      setAllocationsByRoom(byRoom);
    } catch (err) {
      setError(err.message || 'Failed to load rooms.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchRoomsAndOccupants();
  }, []);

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
    setEditingRoom(null);
    setFormData(EMPTY_ROOM_FORM);
    setFormError('');
    setShowFormModal(true);
  };

  const openEditModal = (room) => {
    setEditingRoom(room);
    setFormData({
      roomNumber: room.roomNumber,
      roomType: room.roomType,
      totalCapacity: room.totalCapacity,
      monthlyFee: room.monthlyFee,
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
    setFormData((prev) => {
      if (name === 'roomType' && !editingRoom) {
        return {
          ...prev,
          roomType: value,
          totalCapacity: DEFAULT_CAPACITY_BY_TYPE[value] || prev.totalCapacity,
        };
      }
      return { ...prev, [name]: value };
    });
    if (formError) setFormError('');
  };

  const validateRoomForm = () => {
    const capacity = Number(formData.totalCapacity);
    const fee = Number(formData.monthlyFee);

    if (!String(formData.roomNumber).trim()) {
      return 'Room number is required.';
    }
    if (!ROOM_TYPES.includes(formData.roomType)) {
      return 'Please select a valid room type.';
    }
    if (!Number.isInteger(capacity) || capacity < 1 || capacity > 20) {
      return 'Total capacity must be a whole number between 1 and 20.';
    }
    if (editingRoom && capacity < editingRoom.occupiedBeds) {
      return `Total capacity cannot be less than currently occupied beds (${editingRoom.occupiedBeds}).`;
    }
    if (formData.monthlyFee === '' || !Number.isFinite(fee) || fee < 0) {
      return 'Monthly fee must be a valid non-negative number.';
    }
    return '';
  };

  const handleFormSubmit = async (event) => {
    event.preventDefault();
    const validationMsg = validateRoomForm();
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
        roomNumber: String(formData.roomNumber).trim(),
        roomType: formData.roomType,
        totalCapacity: Number(formData.totalCapacity),
        monthlyFee: Number(formData.monthlyFee),
      };

      if (editingRoom) {
        const res = await updateRoom(editingRoom._id, payload);
        setSuccess(res.message || 'Room updated successfully.');
      } else {
        const res = await createRoom(payload);
        setSuccess(res.message || 'Room added successfully.');
      }

      setShowFormModal(false);
      await fetchRoomsAndOccupants();
    } catch (err) {
      setFormError(err.message || 'Could not save room.');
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
      const res = await deleteRoom(deleteTarget._id);
      setSuccess(res.message || 'Room deleted successfully.');
      setDeleteTarget(null);
      await fetchRoomsAndOccupants();
    } catch (err) {
      setError(err.message || 'Could not delete room.');
      setDeleteTarget(null);
    } finally {
      setDeleting(false);
    }
  };

  const filteredRooms = rooms.filter((room) => {
    const matchesSearch =
      !searchRoom.trim() ||
      room.roomNumber.toLowerCase().includes(searchRoom.trim().toLowerCase());
    const matchesType = typeFilter === 'All' || room.roomType === typeFilter;
    const matchesStatus = statusFilter === 'All' || room.status === statusFilter;
    return matchesSearch && matchesType && matchesStatus;
  });

  const hasFilters = Boolean(searchRoom.trim()) || typeFilter !== 'All' || statusFilter !== 'All';

  const resetFilters = () => {
    setSearchRoom('');
    setTypeFilter('All');
    setStatusFilter('All');
  };

  const availableRoomsCount = rooms.filter((room) => room.status === 'Available').length;
  const totalBedsCount = rooms.reduce((sum, room) => sum + Number(room.totalCapacity || 0), 0);
  const occupiedBedsCount = rooms.reduce((sum, room) => sum + Number(room.occupiedBeds || 0), 0);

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

  return (
    <div className="admin-shell">
      <Sidebar />

      <main className="admin-main">
        <AdminHeader
          title="Room Management"
          breadcrumb="Rooms"
          subtitle="Configure rooms, monitor bed capacity, and track real-time availability."
          actions={
            <button type="button" className="btn btn-navy btn-sm px-3" onClick={openAddModal}>
              + Add Room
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
              Total Rooms: {rooms.length}
            </span>
            <span className="velora-pill velora-pill-brand tabular-nums">
              Available Rooms: {availableRoomsCount}
            </span>
            <span className="velora-pill velora-pill-brand tabular-nums">
              Total Beds: {totalBedsCount}
            </span>
            <span className="velora-pill velora-pill-brand tabular-nums">
              Occupied Beds: {occupiedBedsCount}
            </span>
          </div>

          {/* Filter & Search Toolbar */}
          <div className="velora-toolbar-card">
            <div className="row g-3 align-items-center">
              <div className="col-md-4 col-lg-3">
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
                    placeholder="Search room #..."
                    value={searchRoom}
                    onChange={(e) => setSearchRoom(e.target.value)}
                    aria-label="Search rooms by number"
                  />
                </div>
              </div>

              <div className="col-md-8 col-lg-6">
                <div className="velora-filter-pills">
                  {['All', ...ROOM_TYPES].map((type) => (
                    <button
                      key={type}
                      type="button"
                      className={`velora-filter-pill ${typeFilter === type ? 'active' : ''}`}
                      onClick={() => setTypeFilter(type)}
                    >
                      {type}
                    </button>
                  ))}
                </div>
              </div>

              <div className="col-lg-3 d-flex justify-content-lg-end align-items-center gap-2">
                <select
                  className="form-select velora-input"
                  value={statusFilter}
                  onChange={(e) => setStatusFilter(e.target.value)}
                  aria-label="Filter by room status"
                >
                  <option value="All">Status: All</option>
                  <option value="Available">Status: Available</option>
                  <option value="Full">Status: Full</option>
                </select>
                {hasFilters && (
                  <button
                    type="button"
                    className="btn btn-sm btn-outline-navy"
                    onClick={resetFilters}
                  >
                    Reset
                  </button>
                )}
              </div>
            </div>
          </div>

          {/* Rooms Table */}
          <div className="velora-card">
            <div className="velora-card-header">
              <h5 className="fw-bold mb-0">Room Inventory</h5>
              <span className="velora-pill velora-pill-brand tabular-nums">
                {filteredRooms.length} Room{filteredRooms.length === 1 ? '' : 's'}
              </span>
            </div>

            <div className="table-responsive">
              <table className="table velora-table">
                <thead>
                  <tr>
                    <th>Room</th>
                    <th>Type</th>
                    <th>Bed Occupancy</th>
                    <th>Available</th>
                    <th>Monthly Fee</th>
                    <th>Status</th>
                    <th className="text-end">Actions</th>
                  </tr>
                </thead>
                <tbody>
                  {loading ? (
                    [1, 2, 3, 4].map((idx) => (
                      <tr key={idx}>
                        <td colSpan="7">
                          <div className="velora-skeleton" style={{ height: 22, width: '100%' }} />
                        </td>
                      </tr>
                    ))
                  ) : filteredRooms.length === 0 ? (
                    <tr>
                      <td colSpan="7">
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
                              <path d="M3 7v11m0-4h18m0 4v-8a2 2 0 0 0-2-2H5a2 2 0 0 0-2 2" />
                            </svg>
                          </div>
                          <h6 className="fw-bold mb-1">
                            {hasFilters ? 'No Rooms Match Filters' : 'No Hostel Rooms Added Yet'}
                          </h6>
                          <p className="text-secondary small mb-3">
                            {hasFilters
                              ? 'Try clearing your search or selecting All room types.'
                              : 'Create your first hostel room to start managing capacities and fees.'}
                          </p>
                          {hasFilters ? (
                            <button
                              type="button"
                              className="btn btn-sm btn-outline-navy"
                              onClick={resetFilters}
                            >
                              Clear Filters
                            </button>
                          ) : (
                            <button
                              type="button"
                              className="btn btn-sm btn-navy"
                              onClick={openAddModal}
                            >
                              + Add First Room
                            </button>
                          )}
                        </div>
                      </td>
                    </tr>
                  ) : (
                    filteredRooms.map((room) => {
                      const availableBeds = Math.max(0, room.totalCapacity - room.occupiedBeds);
                      const occupancyPercent =
                        room.totalCapacity > 0
                          ? Math.round((room.occupiedBeds / room.totalCapacity) * 100)
                          : 0;

                      return (
                        <tr key={room._id}>
                          <td className="fw-bold">Room {room.roomNumber}</td>
                          <td>
                            <span className="velora-room-type-tag">{room.roomType}</span>
                          </td>
                          <td className="velora-capacity-cell">
                            <div className="d-flex justify-content-between small fw-medium tabular-nums">
                              <span>
                                {room.occupiedBeds} / {room.totalCapacity} beds
                              </span>
                              <span className="text-secondary">{occupancyPercent}%</span>
                            </div>
                            <div className="velora-capacity-track">
                              <motion.div
                                className={`velora-capacity-fill ${
                                  room.status === 'Full' ? 'is-full' : ''
                                }`}
                                initial={
                                  shouldReduceMotion
                                    ? { width: `${occupancyPercent}%` }
                                    : { width: 0 }
                                }
                                animate={{ width: `${occupancyPercent}%` }}
                                transition={{ duration: 0.45, ease: [0.22, 1, 0.36, 1] }}
                              />
                            </div>
                          </td>
                          <td className="fw-semibold tabular-nums">
                            {availableBeds} bed{availableBeds === 1 ? '' : 's'}
                          </td>
                          <td className="fw-medium tabular-nums">
                            {formatCurrency(room.monthlyFee)}
                          </td>
                          <td>
                            <span
                              className={`velora-status-badge ${
                                room.status === 'Available'
                                  ? 'velora-status-success'
                                  : 'velora-status-danger'
                              }`}
                            >
                              {room.status}
                            </span>
                          </td>
                          <td className="text-end text-nowrap">
                            <button
                              type="button"
                              className="btn btn-sm btn-soft-primary me-2"
                              onClick={() => setViewTarget(room)}
                            >
                              View
                            </button>
                            <button
                              type="button"
                              className="btn btn-sm btn-outline-navy me-2"
                              onClick={() => openEditModal(room)}
                            >
                              Edit
                            </button>
                            <button
                              type="button"
                              className="btn btn-sm btn-soft-danger"
                              onClick={() => setDeleteTarget(room)}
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

      {/* View, Add/Edit, and Delete Modals */}
      <AnimatePresence>
        {viewTarget && (
          <motion.div
            key="view-room-modal"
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
                  <div>
                    <h5 className="modal-title fw-bold mb-0">
                      Room {viewTarget.roomNumber} ({viewTarget.roomType})
                    </h5>
                    <small className="text-secondary">Capacity and active residents overview</small>
                  </div>
                  <button
                    type="button"
                    className="btn-close"
                    aria-label="Close"
                    onClick={() => setViewTarget(null)}
                  />
                </div>

                <div className="modal-body velora-modal-body">
                  <div className="velora-detail-grid mb-4">
                    <div className="velora-detail-item">
                      <div className="velora-detail-label">Status</div>
                      <span
                        className={`velora-status-badge ${
                          viewTarget.status === 'Available'
                            ? 'velora-status-success'
                            : 'velora-status-danger'
                        }`}
                      >
                        {viewTarget.status}
                      </span>
                    </div>
                    <div className="velora-detail-item">
                      <div className="velora-detail-label">Occupancy</div>
                      <div className="fw-bold tabular-nums">
                        {viewTarget.occupiedBeds} / {viewTarget.totalCapacity} beds
                      </div>
                    </div>
                    <div className="velora-detail-item">
                      <div className="velora-detail-label">Available Capacity</div>
                      <div className="fw-bold tabular-nums">
                        {Math.max(0, viewTarget.totalCapacity - viewTarget.occupiedBeds)} bed(s)
                      </div>
                    </div>
                    <div className="velora-detail-item">
                      <div className="velora-detail-label">Monthly Fee</div>
                      <div className="fw-bold tabular-nums">
                        {formatCurrency(viewTarget.monthlyFee)}
                      </div>
                    </div>
                  </div>

                  <h6 className="fw-bold mb-2">Current Residents</h6>
                  {(allocationsByRoom[viewTarget._id] || []).length === 0 ? (
                    <p className="text-secondary small mb-0">
                      No students are currently assigned to this room.
                    </p>
                  ) : (
                    <div className="list-group">
                      {allocationsByRoom[viewTarget._id].map((alloc) => (
                        <div
                          key={alloc._id}
                          className="list-group-item d-flex justify-content-between align-items-center"
                        >
                          <div>
                            <div className="fw-semibold">
                              {alloc.student?.fullName || 'Removed Student'}
                            </div>
                            <small className="text-secondary">
                              {alloc.student?.email} &middot; Assigned{' '}
                              {formatDate(alloc.allocationDate)}
                            </small>
                          </div>
                          <span className="velora-status-badge velora-status-success">Active</span>
                        </div>
                      ))}
                    </div>
                  )}
                </div>

                <div className="modal-footer velora-modal-footer justify-content-between">
                  <Link to="/allocations" className="btn btn-sm btn-soft-primary">
                    Go to Allocations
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
                      Edit Room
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

        {showFormModal && (
          <motion.div
            key="form-room-modal"
            className="modal show d-block velora-modal-backdrop"
            tabIndex="-1"
            role="dialog"
            aria-modal="true"
            onClick={(e) => {
              if (e.target === e.currentTarget) closeFormModal();
            }}
            {...backdropMotion}
          >
            <motion.div className="modal-dialog modal-dialog-centered" {...dialogMotion}>
              <div className="modal-content velora-modal-content">
                <div className="modal-header velora-modal-header">
                  <h5 className="modal-title fw-bold">
                    {editingRoom ? `Edit Room ${editingRoom.roomNumber}` : 'Add New Room'}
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

                    <div className="mb-3">
                      <label htmlFor="roomNumber" className="velora-label">
                        Room Number <span className="text-danger">*</span>
                      </label>
                      <input
                        id="roomNumber"
                        type="text"
                        name="roomNumber"
                        className="form-control velora-input"
                        placeholder="e.g., 101 or A-12"
                        value={formData.roomNumber}
                        onChange={handleFieldChange}
                        required
                      />
                    </div>

                    <div className="mb-3">
                      <label htmlFor="roomType" className="velora-label">
                        Room Type <span className="text-danger">*</span>
                      </label>
                      <select
                        id="roomType"
                        name="roomType"
                        className="form-select velora-input"
                        value={formData.roomType}
                        onChange={handleFieldChange}
                      >
                        {ROOM_TYPES.map((type) => (
                          <option key={type} value={type}>
                            {type}
                          </option>
                        ))}
                      </select>
                    </div>

                    <div className="mb-3">
                      <label htmlFor="totalCapacity" className="velora-label">
                        Total Capacity (Beds) <span className="text-danger">*</span>
                      </label>
                      <input
                        id="totalCapacity"
                        type="number"
                        name="totalCapacity"
                        min={editingRoom ? Math.max(1, editingRoom.occupiedBeds) : 1}
                        max="20"
                        className="form-control velora-input"
                        value={formData.totalCapacity}
                        onChange={handleFieldChange}
                        required
                      />
                      {editingRoom && (
                        <div className="form-text">
                          Currently occupied beds: {editingRoom.occupiedBeds} (cannot set capacity
                          lower than occupied beds)
                        </div>
                      )}
                    </div>

                    <div className="mb-1">
                      <label htmlFor="monthlyFee" className="velora-label">
                        Monthly Fee (PKR) <span className="text-danger">*</span>
                      </label>
                      <input
                        id="monthlyFee"
                        type="number"
                        name="monthlyFee"
                        min="0"
                        className="form-control velora-input"
                        placeholder="e.g., 15000"
                        value={formData.monthlyFee}
                        onChange={handleFieldChange}
                        required
                      />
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
                        : editingRoom
                        ? 'Update Room'
                        : 'Save Room'}
                    </button>
                  </div>
                </form>
              </div>
            </motion.div>
          </motion.div>
        )}

        {deleteTarget && (
          <motion.div
            key="delete-room-modal"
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
                  <h5 className="modal-title fw-bold text-danger">Confirm Room Deletion</h5>
                  <button
                    type="button"
                    className="btn-close"
                    aria-label="Close"
                    onClick={() => !deleting && setDeleteTarget(null)}
                  />
                </div>
                <div className="modal-body velora-modal-body">
                  Are you sure you want to delete <strong>Room {deleteTarget.roomNumber}</strong> (
                  {deleteTarget.roomType})?
                  {deleteTarget.occupiedBeds > 0 && (
                    <div className="velora-alert velora-alert-info mt-3 mb-0 py-2 small">
                      <span>
                        Note: This room currently has {deleteTarget.occupiedBeds} active bed
                        allocation(s). Deletion will be blocked until beds are released.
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
                    {deleting ? 'Deleting...' : 'Delete Room'}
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

export default Rooms;
