import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { AnimatePresence, motion, useReducedMotion } from 'framer-motion';
import Sidebar from '../components/Sidebar';
import AdminHeader from '../components/AdminHeader';
import {
  createAllocation,
  deleteAllocation,
  formatCurrency,
  formatDate,
  getAllocations,
  getInitials,
  getRooms,
  getStudents,
  releaseAllocation,
  toDateInputValue,
} from '../../services/api';

function Allocations() {
  const shouldReduceMotion = useReducedMotion();

  const [allocations, setAllocations] = useState([]);
  const [students, setStudents] = useState([]);
  const [rooms, setRooms] = useState([]);
  const [statusFilter, setStatusFilter] = useState('All');
  const [searchQuery, setSearchQuery] = useState('');

  const [formData, setFormData] = useState({
    studentId: '',
    roomId: '',
    allocationDate: toDateInputValue(),
    monthlyFee: '',
  });

  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');
  const [busyId, setBusyId] = useState('');
  const [releaseTarget, setReleaseTarget] = useState(null);
  const [deleteTarget, setDeleteTarget] = useState(null);

  const loadAllData = async () => {
    setLoading(true);
    setError('');
    try {
      const [allocData, studentData, roomData] = await Promise.all([
        getAllocations(),
        getStudents(),
        getRooms(),
      ]);
      setAllocations(allocData);
      setStudents(studentData);
      setRooms(roomData);
    } catch (err) {
      setError(err.message || 'Failed to load allocation data.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadAllData();
  }, []);

  useEffect(() => {
    const handleKeyDown = (event) => {
      if (event.key !== 'Escape' || busyId) return;
      if (releaseTarget) setReleaseTarget(null);
      if (deleteTarget) setDeleteTarget(null);
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [releaseTarget, deleteTarget, busyId]);

  const activeAllocations = allocations.filter((item) => item.status === 'Active');
  const releasedAllocations = allocations.filter((item) => item.status === 'Released');
  const activeStudentIds = new Set(
    activeAllocations.filter((item) => item.student?._id).map((item) => item.student._id)
  );
  const unallocatedCount = students.filter((s) => !activeStudentIds.has(s._id)).length;
  const totalFreeBeds = rooms.reduce(
    (sum, r) => sum + Math.max(0, r.totalCapacity - r.occupiedBeds),
    0
  );

  const selectedStudent = students.find((s) => s._id === formData.studentId);
  const selectedRoom = rooms.find((r) => r._id === formData.roomId);

  const handleRoomSelect = (event) => {
    const selectedRoomId = event.target.value;
    const roomObj = rooms.find((room) => room._id === selectedRoomId);
    setFormData((prev) => ({
      ...prev,
      roomId: selectedRoomId,
      monthlyFee: roomObj ? String(roomObj.monthlyFee) : '',
    }));
    if (error) setError('');
  };

  const handleAllocateSubmit = async (event) => {
    event.preventDefault();
    setError('');
    setSuccess('');

    if (!formData.studentId || !formData.roomId || !formData.allocationDate) {
      setError('Please select a student, an available room, and an allocation date.');
      return;
    }

    const parsedFee = Number(formData.monthlyFee);
    if (formData.monthlyFee === '' || !Number.isFinite(parsedFee) || parsedFee < 0) {
      setError('Please enter a valid non-negative monthly fee.');
      return;
    }

    setSubmitting(true);
    try {
      const res = await createAllocation({
        studentId: formData.studentId,
        roomId: formData.roomId,
        allocationDate: formData.allocationDate,
        monthlyFee: parsedFee,
      });
      setSuccess(res.message || 'Room allocated successfully.');
      setFormData({
        studentId: '',
        roomId: '',
        allocationDate: toDateInputValue(),
        monthlyFee: '',
      });
      await loadAllData();
    } catch (err) {
      setError(err.message || 'Could not allocate room.');
    } finally {
      setSubmitting(false);
    }
  };

  const handleConfirmRelease = async () => {
    if (!releaseTarget) return;
    setBusyId(releaseTarget._id);
    setError('');
    setSuccess('');
    try {
      const res = await releaseAllocation(releaseTarget._id);
      setSuccess(res.message || 'Room released successfully.');
      setReleaseTarget(null);
      await loadAllData();
    } catch (err) {
      setError(err.message || 'Could not release room.');
      setReleaseTarget(null);
    } finally {
      setBusyId('');
    }
  };

  const handleConfirmDelete = async () => {
    if (!deleteTarget) return;
    setBusyId(deleteTarget._id);
    setError('');
    setSuccess('');
    try {
      const res = await deleteAllocation(deleteTarget._id);
      setSuccess(res.message || 'Allocation deleted successfully.');
      setDeleteTarget(null);
      await loadAllData();
    } catch (err) {
      setError(err.message || 'Could not delete allocation.');
      setDeleteTarget(null);
    } finally {
      setBusyId('');
    }
  };

  const filteredAllocations = allocations.filter((item) => {
    const matchesStatus = statusFilter === 'All' || item.status === statusFilter;
    const term = searchQuery.trim().toLowerCase();
    const matchesSearch =
      !term ||
      (item.student?.fullName || '').toLowerCase().includes(term) ||
      (item.student?.email || '').toLowerCase().includes(term) ||
      (item.room?.roomNumber || '').toLowerCase().includes(term);
    return matchesStatus && matchesSearch;
  });

  const hasFilters = Boolean(searchQuery.trim()) || statusFilter !== 'All';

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
          title="Room Allocation"
          breadcrumb="Allocations"
          subtitle="Assign available beds to students and synchronize hostel occupancy in real time."
          actions={
            <Link to="/rooms" className="btn btn-outline-navy btn-sm px-3">
              View Rooms
            </Link>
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

          {/* Monochrome Live Summary Strip */}
          <div className="velora-summary-strip">
            <div className="velora-summary-chip">
              <div>
                <div className="small text-secondary fw-semibold">Active Allocations</div>
                <div className="velora-summary-chip-value tabular-nums">
                  {activeAllocations.length}
                </div>
              </div>
              <span className="velora-status-badge velora-status-success">Live</span>
            </div>

            <div className="velora-summary-chip">
              <div>
                <div className="small text-secondary fw-semibold">Open Beds Available</div>
                <div className="velora-summary-chip-value tabular-nums">{totalFreeBeds}</div>
              </div>
              <Link to="/rooms" className="btn btn-sm btn-soft-primary">
                Rooms
              </Link>
            </div>

            <div className="velora-summary-chip">
              <div>
                <div className="small text-secondary fw-semibold">Unallocated Students</div>
                <div className="velora-summary-chip-value tabular-nums">{unallocatedCount}</div>
              </div>
              <Link to="/students" className="btn btn-sm btn-outline-navy">
                Students
              </Link>
            </div>
          </div>

          {/* Allocate Room Form Card */}
          <div className="velora-card velora-allocation-form-card p-4 mb-4">
            <div className="d-flex flex-wrap justify-content-between align-items-center gap-2 mb-3">
              <div>
                <h5 className="fw-bold mb-0">Allocate Room to Student</h5>
                <small className="text-secondary">
                  A student can hold one active room at a time and rooms cannot exceed capacity.
                </small>
              </div>
            </div>

            <form onSubmit={handleAllocateSubmit} noValidate>
              <div className="row g-3 align-items-end">
                <div className="col-md-6 col-lg-3">
                  <label htmlFor="selectStudent" className="velora-label">
                    Select Student <span className="text-danger">*</span>
                  </label>
                  <select
                    id="selectStudent"
                    className="form-select velora-input"
                    value={formData.studentId}
                    disabled={loading}
                    onChange={(e) =>
                      setFormData((prev) => ({ ...prev, studentId: e.target.value }))
                    }
                    required
                  >
                    <option value="">
                      {loading ? 'Loading students...' : '-- Choose Student --'}
                    </option>
                    {students.map((student) => {
                      const alreadyAllocated = activeStudentIds.has(student._id);
                      return (
                        <option
                          key={student._id}
                          value={student._id}
                          disabled={alreadyAllocated}
                        >
                          {student.fullName} ({student.email})
                          {alreadyAllocated ? ' — Already Allocated' : ''}
                        </option>
                      );
                    })}
                  </select>
                </div>

                <div className="col-md-6 col-lg-4">
                  <label htmlFor="selectRoom" className="velora-label">
                    Select Room <span className="text-danger">*</span>
                  </label>
                  <select
                    id="selectRoom"
                    className="form-select velora-input"
                    value={formData.roomId}
                    disabled={loading}
                    onChange={handleRoomSelect}
                    required
                  >
                    <option value="">
                      {loading ? 'Loading rooms...' : '-- Choose Available Room --'}
                    </option>
                    {rooms.map((room) => {
                      const availableBeds = Math.max(0, room.totalCapacity - room.occupiedBeds);
                      const isFull = room.status === 'Full' || availableBeds === 0;
                      return (
                        <option key={room._id} value={room._id} disabled={isFull}>
                          Room {room.roomNumber} ({room.roomType}) &mdash;{' '}
                          {isFull
                            ? 'Full'
                            : `${availableBeds} of ${room.totalCapacity} bed(s) free`}
                        </option>
                      );
                    })}
                  </select>
                </div>

                <div className="col-md-4 col-lg-2">
                  <label htmlFor="allocationDate" className="velora-label">
                    Allocation Date <span className="text-danger">*</span>
                  </label>
                  <input
                    id="allocationDate"
                    type="date"
                    className="form-control velora-input"
                    value={formData.allocationDate}
                    onChange={(e) =>
                      setFormData((prev) => ({ ...prev, allocationDate: e.target.value }))
                    }
                    required
                  />
                </div>

                <div className="col-md-4 col-lg-2">
                  <label htmlFor="allocationFee" className="velora-label">
                    Monthly Fee <span className="text-danger">*</span>
                  </label>
                  <input
                    id="allocationFee"
                    type="number"
                    min="0"
                    className="form-control velora-input"
                    placeholder="PKR"
                    value={formData.monthlyFee}
                    onChange={(e) =>
                      setFormData((prev) => ({ ...prev, monthlyFee: e.target.value }))
                    }
                    required
                  />
                </div>

                <div className="col-md-4 col-lg-1 d-grid">
                  <button
                    type="submit"
                    className="btn btn-navy"
                    disabled={submitting || loading}
                  >
                    {submitting ? '...' : 'Assign'}
                  </button>
                </div>
              </div>

              {selectedStudent && selectedRoom && (
                <div className="velora-allocation-preview mt-3">
                  Ready to assign <strong>{selectedStudent.fullName}</strong> to{' '}
                  <strong>
                    Room {selectedRoom.roomNumber} ({selectedRoom.roomType})
                  </strong>{' '}
                  for <strong>{formatCurrency(formData.monthlyFee)}/month</strong>. Remaining open
                  beds after assignment:{' '}
                  <strong>
                    {Math.max(0, selectedRoom.totalCapacity - selectedRoom.occupiedBeds - 1)}
                  </strong>
                  .
                </div>
              )}
            </form>
          </div>

          {/* Filter & Search Toolbar */}
          <div className="velora-toolbar-card">
            <div className="row g-3 align-items-center">
              <div className="col-md-7">
                <div className="velora-filter-pills">
                  {[
                    { key: 'All', count: allocations.length },
                    { key: 'Active', count: activeAllocations.length },
                    { key: 'Released', count: releasedAllocations.length },
                  ].map((tab) => (
                    <button
                      key={tab.key}
                      type="button"
                      className={`velora-filter-pill ${
                        statusFilter === tab.key ? 'active' : ''
                      }`}
                      onClick={() => setStatusFilter(tab.key)}
                    >
                      {tab.key} ({tab.count})
                    </button>
                  ))}
                </div>
              </div>

              <div className="col-md-5 d-flex align-items-center gap-2">
                <div className="velora-search-input-wrap flex-grow-1">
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
                    placeholder="Filter by student or room #..."
                    value={searchQuery}
                    onChange={(e) => setSearchQuery(e.target.value)}
                    aria-label="Filter allocations by student or room"
                  />
                </div>
                {hasFilters && (
                  <button
                    type="button"
                    className="btn btn-sm btn-outline-navy flex-shrink-0"
                    onClick={() => {
                      setSearchQuery('');
                      setStatusFilter('All');
                    }}
                  >
                    Reset
                  </button>
                )}
              </div>
            </div>
          </div>

          {/* Allocations Table */}
          <div className="velora-card">
            <div className="velora-card-header">
              <h5 className="fw-bold mb-0">Allocation History &amp; Active Leases</h5>
              <span className="velora-pill velora-pill-brand tabular-nums">
                {filteredAllocations.length} Record{filteredAllocations.length === 1 ? '' : 's'}
              </span>
            </div>

            <div className="table-responsive">
              <table className="table velora-table">
                <thead>
                  <tr>
                    <th>Student</th>
                    <th>Room</th>
                    <th>Room Occupancy</th>
                    <th>Allocation Date</th>
                    <th>Monthly Fee</th>
                    <th>Status</th>
                    <th className="text-end">Actions</th>
                  </tr>
                </thead>
                <tbody>
                  {loading ? (
                    [1, 2, 3].map((idx) => (
                      <tr key={idx}>
                        <td colSpan="7">
                          <div className="velora-skeleton" style={{ height: 22, width: '100%' }} />
                        </td>
                      </tr>
                    ))
                  ) : filteredAllocations.length === 0 ? (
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
                              <path d="M9 11l3 3L22 4" />
                              <path d="M21 12v7a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h11" />
                            </svg>
                          </div>
                          <h6 className="fw-bold mb-1">No Allocations Found</h6>
                          <p className="text-secondary small mb-0">
                            {hasFilters
                              ? 'Try adjusting your status filter or search query.'
                              : 'Select a student and an available room above to create your first allocation.'}
                          </p>
                        </div>
                      </td>
                    </tr>
                  ) : (
                    filteredAllocations.map((item) => {
                      const roomOccPercent =
                        item.room && item.room.totalCapacity > 0
                          ? Math.round((item.room.occupiedBeds / item.room.totalCapacity) * 100)
                          : 0;

                      return (
                        <tr key={item._id}>
                          <td>
                            <div className="d-flex align-items-center gap-2">
                              <span className="velora-avatar" aria-hidden="true">
                                {getInitials(item.student?.fullName)}
                              </span>
                              <div>
                                <div className="fw-semibold">
                                  {item.student?.fullName || 'Removed Student'}
                                </div>
                                <small className="text-secondary">
                                  {item.student?.email || 'No email'}
                                </small>
                              </div>
                            </div>
                          </td>
                          <td>
                            {item.room ? (
                              <div>
                                <div className="fw-semibold">Room {item.room.roomNumber}</div>
                                <small className="text-secondary">{item.room.roomType}</small>
                              </div>
                            ) : (
                              'Removed Room'
                            )}
                          </td>
                          <td className="velora-capacity-cell">
                            {item.room ? (
                              <div>
                                <div className="d-flex justify-content-between small tabular-nums">
                                  <span>
                                    {item.room.occupiedBeds} / {item.room.totalCapacity} beds
                                  </span>
                                  <span className="text-secondary">{roomOccPercent}%</span>
                                </div>
                                <div className="velora-capacity-track">
                                  <div
                                    className={`velora-capacity-fill ${
                                      item.room.status === 'Full' ? 'is-full' : ''
                                    }`}
                                    style={{ width: `${roomOccPercent}%` }}
                                  />
                                </div>
                              </div>
                            ) : (
                              '—'
                            )}
                          </td>
                          <td className="text-secondary tabular-nums">
                            {formatDate(item.allocationDate)}
                          </td>
                          <td className="fw-medium tabular-nums">
                            {formatCurrency(item.monthlyFee)}
                          </td>
                          <td>
                            <span
                              className={`velora-status-badge ${
                                item.status === 'Active'
                                  ? 'velora-status-success'
                                  : 'velora-status-muted'
                              }`}
                            >
                              {item.status}
                            </span>
                          </td>
                          <td className="text-end text-nowrap">
                            {item.status === 'Active' && (
                              <button
                                type="button"
                                className="btn btn-sm btn-soft-primary me-2"
                                onClick={() => setReleaseTarget(item)}
                                disabled={busyId === item._id}
                              >
                                Release Room
                              </button>
                            )}
                            <button
                              type="button"
                              className="btn btn-sm btn-soft-danger"
                              onClick={() => setDeleteTarget(item)}
                              disabled={busyId === item._id}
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

      {/* Release & Delete Confirmation Modals */}
      <AnimatePresence>
        {releaseTarget && (
          <motion.div
            key="release-allocation-modal"
            className="modal show d-block velora-modal-backdrop"
            tabIndex="-1"
            role="dialog"
            aria-modal="true"
            onClick={(e) => {
              if (e.target === e.currentTarget && !busyId) setReleaseTarget(null);
            }}
            {...backdropMotion}
          >
            <motion.div className="modal-dialog modal-dialog-centered" {...dialogMotion}>
              <div className="modal-content velora-modal-content">
                <div className="modal-header velora-modal-header">
                  <h5 className="modal-title fw-bold">Confirm Room Release</h5>
                  <button
                    type="button"
                    className="btn-close"
                    aria-label="Close"
                    onClick={() => !busyId && setReleaseTarget(null)}
                  />
                </div>
                <div className="modal-body velora-modal-body">
                  Release <strong>Room {releaseTarget.room?.roomNumber}</strong> from{' '}
                  <strong>{releaseTarget.student?.fullName}</strong>? This will mark the
                  allocation as <strong>Released</strong> and free 1 bed in the room.
                </div>
                <div className="modal-footer velora-modal-footer">
                  <button
                    type="button"
                    className="btn btn-outline-navy"
                    onClick={() => setReleaseTarget(null)}
                    disabled={Boolean(busyId)}
                  >
                    Cancel
                  </button>
                  <button
                    type="button"
                    className="btn btn-navy"
                    onClick={handleConfirmRelease}
                    disabled={Boolean(busyId)}
                  >
                    {busyId ? 'Releasing...' : 'Confirm Release'}
                  </button>
                </div>
              </div>
            </motion.div>
          </motion.div>
        )}

        {deleteTarget && (
          <motion.div
            key="delete-allocation-modal"
            className="modal show d-block velora-modal-backdrop"
            tabIndex="-1"
            role="dialog"
            aria-modal="true"
            onClick={(e) => {
              if (e.target === e.currentTarget && !busyId) setDeleteTarget(null);
            }}
            {...backdropMotion}
          >
            <motion.div className="modal-dialog modal-dialog-centered" {...dialogMotion}>
              <div className="modal-content velora-modal-content">
                <div className="modal-header velora-modal-header">
                  <h5 className="modal-title fw-bold text-danger">Delete Allocation Record</h5>
                  <button
                    type="button"
                    className="btn-close"
                    aria-label="Close"
                    onClick={() => !busyId && setDeleteTarget(null)}
                  />
                </div>
                <div className="modal-body velora-modal-body">
                  Are you sure you want to delete this allocation record for{' '}
                  <strong>{deleteTarget.student?.fullName || 'this student'}</strong>?
                  {deleteTarget.status === 'Active' && (
                    <div className="velora-alert velora-alert-info mt-3 mb-0 py-2 small">
                      <span>
                        Because this allocation is still Active, deleting it will automatically free
                        1 occupied bed in Room {deleteTarget.room?.roomNumber}.
                      </span>
                    </div>
                  )}
                </div>
                <div className="modal-footer velora-modal-footer">
                  <button
                    type="button"
                    className="btn btn-outline-navy"
                    onClick={() => setDeleteTarget(null)}
                    disabled={Boolean(busyId)}
                  >
                    Cancel
                  </button>
                  <button
                    type="button"
                    className="btn btn-danger"
                    onClick={handleConfirmDelete}
                    disabled={Boolean(busyId)}
                  >
                    {busyId ? 'Deleting...' : 'Delete Allocation'}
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

export default Allocations;
