import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { motion, useReducedMotion } from 'framer-motion';
import Sidebar from '../components/Sidebar';
import AdminHeader from '../components/AdminHeader';
import { formatDate, getAuthUser, getDashboardStats, getInitials } from '../../services/api';

function Dashboard() {
  const user = getAuthUser();
  const shouldReduceMotion = useReducedMotion();
  const [data, setData] = useState({
    stats: {
      totalStudents: 0,
      totalRooms: 0,
      availableRooms: 0,
      occupiedRooms: 0,
      fullRooms: 0,
      totalBeds: 0,
      occupiedBeds: 0,
      activeAllocations: 0,
    },
    recentStudents: [],
    recentAllocations: [],
  });
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const loadDashboard = async () => {
    setLoading(true);
    setError('');
    try {
      const response = await getDashboardStats();
      setData(response);
    } catch (err) {
      setError(err.message || 'Unable to load dashboard statistics.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadDashboard();
  }, []);

  const { stats, recentStudents, recentAllocations } = data;
  const bedOccupancyPercent =
    stats.totalBeds > 0 ? Math.round((stats.occupiedBeds / stats.totalBeds) * 100) : 0;
  const availableBeds = Math.max(0, stats.totalBeds - stats.occupiedBeds);

  const ringRadius = 52;
  const ringCircumference = 2 * Math.PI * ringRadius;
  const ringDashOffset = ringCircumference - (bedOccupancyPercent / 100) * ringCircumference;

  const recentActivity = [
    ...recentStudents.map((student) => ({
      id: `student-${student._id}`,
      category: 'Student',
      title: `${student.fullName} registered`,
      detail: student.email,
      timestamp: student.createdAt || student.registrationDate,
      dateLabel: formatDate(student.registrationDate || student.createdAt),
      muted: false,
    })),
    ...recentAllocations.map((allocation) => ({
      id: `allocation-${allocation._id}`,
      category: 'Allocation',
      title:
        allocation.status === 'Active'
          ? `Room ${allocation.room?.roomNumber || 'N/A'} allocated to ${
              allocation.student?.fullName || 'Student'
            }`
          : `Room ${allocation.room?.roomNumber || 'N/A'} released from ${
              allocation.student?.fullName || 'Student'
            }`,
      detail: `${allocation.room?.roomType || 'Hostel'} room • ${allocation.status}`,
      timestamp: allocation.updatedAt || allocation.createdAt || allocation.allocationDate,
      dateLabel: formatDate(allocation.allocationDate || allocation.createdAt),
      muted: allocation.status !== 'Active',
    })),
  ]
    .sort((a, b) => new Date(b.timestamp || 0) - new Date(a.timestamp || 0))
    .slice(0, 6);

  const cardMotion = (delay = 0) =>
    shouldReduceMotion
      ? {}
      : {
          initial: { opacity: 0, y: 12 },
          animate: { opacity: 1, y: 0 },
          transition: { duration: 0.3, delay, ease: [0.22, 1, 0.36, 1] },
        };

  return (
    <div className="admin-shell">
      <Sidebar />

      <main className="admin-main">
        <AdminHeader
          title="Admin Dashboard"
          breadcrumb="Dashboard"
          subtitle={`Welcome back${user?.fullName ? `, ${user.fullName}` : ''}. Live summary synced with MongoDB.`}
          actions={
            <>
              <button
                type="button"
                className="btn btn-outline-navy btn-sm px-3"
                onClick={loadDashboard}
                disabled={loading}
              >
                {loading ? 'Refreshing...' : 'Refresh'}
              </button>
              <Link to="/students" state={{ openModal: true }} className="btn btn-navy btn-sm px-3">
                + Add Student
              </Link>
              <Link to="/rooms" state={{ openModal: true }} className="btn btn-outline-navy btn-sm px-3">
                + Add Room
              </Link>
              <Link to="/allocations" className="btn btn-outline-navy btn-sm px-3">
                Allocate Room
              </Link>
            </>
          }
        />

        <div className="admin-workspace-content">
          {error && (
            <div className="velora-alert velora-alert-danger" role="alert">
              <span>{error}</span>
              <button
                type="button"
                className="btn btn-sm btn-outline-navy"
                onClick={loadDashboard}
              >
                Retry
              </button>
            </div>
          )}

          {loading ? (
            <>
              <div className="row g-3 mb-4">
                {[1, 2, 3, 4].map((idx) => (
                  <div key={idx} className="col-sm-6 col-xl-3">
                    <div className="velora-kpi-card">
                      <div className="velora-skeleton mb-3" style={{ width: '48%', height: 14 }} />
                      <div className="velora-skeleton mb-2" style={{ width: '36%', height: 34 }} />
                      <div className="velora-skeleton" style={{ width: '62%', height: 12 }} />
                    </div>
                  </div>
                ))}
              </div>
              <div className="row g-4 mb-4">
                <div className="col-lg-7">
                  <div className="velora-card p-4">
                    <div className="velora-skeleton mb-3" style={{ width: '42%', height: 20 }} />
                    <div className="velora-skeleton mb-3" style={{ width: '100%', height: 14 }} />
                    <div className="velora-skeleton" style={{ width: '100%', height: 74 }} />
                  </div>
                </div>
                <div className="col-lg-5">
                  <div className="velora-card p-4">
                    <div className="velora-skeleton mb-3" style={{ width: '45%', height: 20 }} />
                    <div className="velora-skeleton mb-2" style={{ width: '100%', height: 52 }} />
                    <div className="velora-skeleton mb-2" style={{ width: '100%', height: 52 }} />
                    <div className="velora-skeleton" style={{ width: '100%', height: 52 }} />
                  </div>
                </div>
              </div>
            </>
          ) : (
            <>
              {/* 4 Monochrome KPI Cards */}
              <div className="row g-3 mb-4">
                <div className="col-sm-6 col-xl-3">
                  <motion.div className="velora-kpi-card" {...cardMotion(0)}>
                    <div className="d-flex justify-content-between align-items-start mb-3">
                      <span className="small fw-semibold text-secondary">Total Students</span>
                      <span className="velora-kpi-icon icon-inverted" aria-hidden="true">
                        <svg
                          width="18"
                          height="18"
                          viewBox="0 0 24 24"
                          fill="none"
                          stroke="currentColor"
                          strokeWidth="2"
                        >
                          <path d="M16 21v-2a4 4 0 0 0-4-4H6a4 4 0 0 0-4 4v2" />
                          <circle cx="9" cy="7" r="4" />
                        </svg>
                      </span>
                    </div>
                    <div className="velora-kpi-value tabular-nums mb-1">{stats.totalStudents}</div>
                    <small className="text-secondary">Registered residents</small>
                  </motion.div>
                </div>

                <div className="col-sm-6 col-xl-3">
                  <motion.div className="velora-kpi-card kpi-charcoal" {...cardMotion(0.05)}>
                    <div className="d-flex justify-content-between align-items-start mb-3">
                      <span className="small fw-semibold text-secondary">Total Rooms</span>
                      <span className="velora-kpi-icon" aria-hidden="true">
                        <svg
                          width="18"
                          height="18"
                          viewBox="0 0 24 24"
                          fill="none"
                          stroke="currentColor"
                          strokeWidth="2"
                        >
                          <path d="M3 7v11m0-4h18m0 4v-8a2 2 0 0 0-2-2H5a2 2 0 0 0-2 2" />
                        </svg>
                      </span>
                    </div>
                    <div className="velora-kpi-value tabular-nums mb-1">{stats.totalRooms}</div>
                    <small className="text-secondary">{stats.totalBeds} total bed capacity</small>
                  </motion.div>
                </div>

                <div className="col-sm-6 col-xl-3">
                  <motion.div className="velora-kpi-card" {...cardMotion(0.1)}>
                    <div className="d-flex justify-content-between align-items-start mb-3">
                      <span className="small fw-semibold text-secondary">Occupied Beds</span>
                      <span className="velora-kpi-icon" aria-hidden="true">
                        <svg
                          width="18"
                          height="18"
                          viewBox="0 0 24 24"
                          fill="none"
                          stroke="currentColor"
                          strokeWidth="2"
                        >
                          <rect x="3" y="4" width="18" height="16" rx="2" />
                          <path d="M9 12h6" />
                        </svg>
                      </span>
                    </div>
                    <div className="velora-kpi-value tabular-nums mb-1">{stats.occupiedBeds}</div>
                    <small className="text-secondary">
                      Across {stats.occupiedRooms} occupied room(s)
                    </small>
                  </motion.div>
                </div>

                <div className="col-sm-6 col-xl-3">
                  <motion.div className="velora-kpi-card kpi-graphite" {...cardMotion(0.15)}>
                    <div className="d-flex justify-content-between align-items-start mb-3">
                      <span className="small fw-semibold text-secondary">Available Beds</span>
                      <span className="velora-kpi-icon" aria-hidden="true">
                        <svg
                          width="18"
                          height="18"
                          viewBox="0 0 24 24"
                          fill="none"
                          stroke="currentColor"
                          strokeWidth="2"
                        >
                          <polyline points="20 6 9 17 4 12" />
                        </svg>
                      </span>
                    </div>
                    <div className="velora-kpi-value tabular-nums mb-1">{availableBeds}</div>
                    <small className="text-secondary">
                      Across {stats.availableRooms} open room(s)
                    </small>
                  </motion.div>
                </div>
              </div>

              {/* Bed Utilization Visualization & Quick Actions */}
              <div className="row g-4 mb-4">
                <div className="col-lg-7">
                  <motion.div className="velora-card p-4 h-100" {...cardMotion(0.18)}>
                    <div className="d-flex flex-column flex-sm-row align-items-start align-items-sm-center gap-4 mb-4">
                      {/* Clean SVG Monochrome Occupancy Ring */}
                      <div className="velora-donut-wrap">
                        <svg
                          width="132"
                          height="132"
                          viewBox="0 0 132 132"
                          role="img"
                          aria-label={`Bed occupancy is ${bedOccupancyPercent} percent`}
                        >
                          <circle
                            cx="66"
                            cy="66"
                            r={ringRadius}
                            fill="none"
                            stroke="#e4e4e7"
                            strokeWidth="10"
                          />
                          <motion.circle
                            cx="66"
                            cy="66"
                            r={ringRadius}
                            fill="none"
                            stroke="#09090b"
                            strokeWidth="10"
                            strokeLinecap="round"
                            strokeDasharray={ringCircumference}
                            initial={
                              shouldReduceMotion
                                ? { strokeDashoffset: ringDashOffset }
                                : { strokeDashoffset: ringCircumference }
                            }
                            animate={{ strokeDashoffset: ringDashOffset }}
                            transition={{ duration: 0.7, ease: [0.22, 1, 0.36, 1] }}
                            transform="rotate(-90 66 66)"
                          />
                        </svg>
                        <div className="velora-donut-center">
                          <span
                            className="fw-bold fs-4 tabular-nums"
                            style={{ color: '#09090b', fontFamily: 'var(--font-mono)' }}
                          >
                            {bedOccupancyPercent}%
                          </span>
                          <small className="text-secondary" style={{ fontSize: '0.72rem' }}>
                            Occupied
                          </small>
                        </div>
                      </div>

                      <div className="flex-grow-1 w-100">
                        <div className="d-flex justify-content-between align-items-start gap-2 mb-2">
                          <div>
                            <h5 className="fw-bold mb-1">Hostel Bed Utilization</h5>
                            <p className="small text-secondary mb-0">
                              Real-time bed allocation derived from MongoDB room records
                            </p>
                          </div>
                          <span className="velora-pill velora-pill-brand tabular-nums">
                            {stats.occupiedBeds} / {stats.totalBeds} Beds
                          </span>
                        </div>

                        <div
                          className="velora-occupancy-bar-track mt-3"
                          role="progressbar"
                          aria-valuenow={bedOccupancyPercent}
                          aria-valuemin="0"
                          aria-valuemax="100"
                        >
                          <motion.div
                            className="velora-occupancy-bar-fill"
                            initial={
                              shouldReduceMotion
                                ? { width: `${bedOccupancyPercent}%` }
                                : { width: 0 }
                            }
                            animate={{ width: `${bedOccupancyPercent}%` }}
                            transition={{ duration: 0.65, ease: [0.22, 1, 0.36, 1] }}
                          />
                        </div>
                      </div>
                    </div>

                    <div className="row g-3">
                      <div className="col-6 col-sm-3">
                        <div className="p-3 rounded-3 bg-light border">
                          <div className="small text-secondary">Total Beds</div>
                          <div className="fw-bold fs-5 tabular-nums text-dark">{stats.totalBeds}</div>
                        </div>
                      </div>
                      <div className="col-6 col-sm-3">
                        <div className="p-3 rounded-3 bg-light border">
                          <div className="small text-secondary">Open Rooms</div>
                          <div className="fw-bold fs-5 tabular-nums text-dark">
                            {stats.availableRooms}
                          </div>
                        </div>
                      </div>
                      <div className="col-6 col-sm-3">
                        <div className="p-3 rounded-3 bg-light border">
                          <div className="small text-secondary">Full Rooms</div>
                          <div className="fw-bold fs-5 tabular-nums text-dark">
                            {stats.fullRooms ?? 0}
                          </div>
                        </div>
                      </div>
                      <div className="col-6 col-sm-3">
                        <div className="p-3 rounded-3 bg-light border">
                          <div className="small text-secondary">Active Leases</div>
                          <div className="fw-bold fs-5 tabular-nums text-dark">
                            {stats.activeAllocations ?? 0}
                          </div>
                        </div>
                      </div>
                    </div>
                  </motion.div>
                </div>

                <div className="col-lg-5">
                  <motion.div className="velora-card p-4 h-100" {...cardMotion(0.22)}>
                    <h5 className="fw-bold mb-1">Quick Actions</h5>
                    <p className="small text-secondary mb-3">
                      Jump directly into core daily hostel operations
                    </p>

                    <div className="d-flex flex-column gap-2">
                      <Link
                        to="/students"
                        state={{ openModal: true }}
                        className="velora-quick-action-tile"
                      >
                        <div>
                          <div className="fw-semibold">Register New Student</div>
                          <small className="text-secondary">
                            Add profile, CNIC, and contact info
                          </small>
                        </div>
                        <span className="fw-bold" style={{ color: '#09090b' }}>
                          &rarr;
                        </span>
                      </Link>

                      <Link
                        to="/rooms"
                        state={{ openModal: true }}
                        className="velora-quick-action-tile"
                      >
                        <div>
                          <div className="fw-semibold">Create Hostel Room</div>
                          <small className="text-secondary">
                            Define capacity, type, and monthly fee
                          </small>
                        </div>
                        <span className="fw-bold" style={{ color: '#09090b' }}>
                          &rarr;
                        </span>
                      </Link>

                      <Link to="/allocations" className="velora-quick-action-tile">
                        <div>
                          <div className="fw-semibold">Assign or Release Bed</div>
                          <small className="text-secondary">
                            Allocate rooms or release occupied beds
                          </small>
                        </div>
                        <span className="fw-bold" style={{ color: '#09090b' }}>
                          &rarr;
                        </span>
                      </Link>
                    </div>
                  </motion.div>
                </div>
              </div>

              {/* Recent Students & Recent Allocations Tables */}
              <div className="row g-4 mb-4">
                <div className="col-lg-6">
                  <motion.div className="velora-card h-100" {...cardMotion(0.25)}>
                    <div className="velora-card-header">
                      <h5 className="fw-bold mb-0">Recent Students</h5>
                      <Link to="/students" className="btn btn-sm btn-outline-navy">
                        Manage All
                      </Link>
                    </div>
                    <div className="table-responsive">
                      <table className="table velora-table">
                        <thead>
                          <tr>
                            <th>Student</th>
                            <th>Registered</th>
                          </tr>
                        </thead>
                        <tbody>
                          {recentStudents.length === 0 ? (
                            <tr>
                              <td colSpan="2">
                                <div className="velora-empty-state py-4">
                                  <p className="text-secondary mb-2">No students registered yet.</p>
                                  <Link
                                    to="/students"
                                    state={{ openModal: true }}
                                    className="btn btn-sm btn-navy"
                                  >
                                    + Add First Student
                                  </Link>
                                </div>
                              </td>
                            </tr>
                          ) : (
                            recentStudents.map((student) => (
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
                                <td className="text-secondary tabular-nums">
                                  {formatDate(student.registrationDate)}
                                </td>
                              </tr>
                            ))
                          )}
                        </tbody>
                      </table>
                    </div>
                  </motion.div>
                </div>

                <div className="col-lg-6">
                  <motion.div className="velora-card h-100" {...cardMotion(0.28)}>
                    <div className="velora-card-header">
                      <h5 className="fw-bold mb-0">Recent Allocations</h5>
                      <Link to="/allocations" className="btn btn-sm btn-outline-navy">
                        View All
                      </Link>
                    </div>
                    <div className="table-responsive">
                      <table className="table velora-table">
                        <thead>
                          <tr>
                            <th>Student</th>
                            <th>Room</th>
                            <th>Date</th>
                            <th>Status</th>
                          </tr>
                        </thead>
                        <tbody>
                          {recentAllocations.length === 0 ? (
                            <tr>
                              <td colSpan="4">
                                <div className="velora-empty-state py-4">
                                  <p className="text-secondary mb-2">
                                    No room allocations recorded yet.
                                  </p>
                                  <Link to="/allocations" className="btn btn-sm btn-navy">
                                    Assign a Room
                                  </Link>
                                </div>
                              </td>
                            </tr>
                          ) : (
                            recentAllocations.map((allocation) => (
                              <tr key={allocation._id}>
                                <td className="fw-semibold">
                                  {allocation.student?.fullName || 'Removed Student'}
                                </td>
                                <td>
                                  {allocation.room ? (
                                    <span>
                                      Room {allocation.room.roomNumber}{' '}
                                      <small className="text-secondary">
                                        ({allocation.room.roomType})
                                      </small>
                                    </span>
                                  ) : (
                                    'Removed Room'
                                  )}
                                </td>
                                <td className="text-secondary tabular-nums">
                                  {formatDate(allocation.allocationDate)}
                                </td>
                                <td>
                                  <span
                                    className={`velora-status-badge ${
                                      allocation.status === 'Active'
                                        ? 'velora-status-success'
                                        : 'velora-status-muted'
                                    }`}
                                  >
                                    {allocation.status}
                                  </span>
                                </td>
                              </tr>
                            ))
                          )}
                        </tbody>
                      </table>
                    </div>
                  </motion.div>
                </div>
              </div>

              {/* Recent Activity Feed (Derived from Real Backend Records) */}
              <motion.div className="velora-card" {...cardMotion(0.32)}>
                <div className="velora-card-header">
                  <div>
                    <h5 className="fw-bold mb-0">Recent Activity</h5>
                    <small className="text-secondary">
                      Latest verified student registrations and room assignments
                    </small>
                  </div>
                  <span className="velora-pill velora-pill-brand tabular-nums">
                    {recentActivity.length} Event(s)
                  </span>
                </div>

                {recentActivity.length === 0 ? (
                  <div className="velora-empty-state py-4">
                    <p className="text-secondary mb-0">No recent hostel activity recorded yet.</p>
                  </div>
                ) : (
                  <div>
                    {recentActivity.map((item) => (
                      <div key={item.id} className="velora-activity-item">
                        <div className="d-flex align-items-start gap-3">
                          <span
                            className={`velora-activity-dot ${item.muted ? 'dot-muted' : ''}`}
                            aria-hidden="true"
                          />
                          <div>
                            <div className="fw-semibold" style={{ color: '#09090b' }}>
                              {item.title}
                            </div>
                            <small className="text-secondary">{item.detail}</small>
                          </div>
                        </div>
                        <div className="text-end flex-shrink-0">
                          <span className="velora-pill velora-pill-brand me-2" style={{ fontSize: '0.72rem' }}>
                            {item.category}
                          </span>
                          <small className="text-secondary tabular-nums d-block mt-1">
                            {item.dateLabel}
                          </small>
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </motion.div>
            </>
          )}
        </div>
      </main>
    </div>
  );
}

export default Dashboard;
