import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import Sidebar from '../components/Sidebar';
import { formatDate, getAuthUser, getDashboardStats, getInitials } from '../../services/api';

function Dashboard() {
  const user = getAuthUser();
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

  return (
    <div className="admin-shell">
      <Sidebar />

      <main className="admin-main">
        <div className="admin-workspace-content velora-fade-in">
          {/* Header & Primary Actions */}
          <div className="admin-page-header">
            <div>
              <h1 className="admin-page-title">Admin Dashboard</h1>
              <p className="admin-page-subtitle">
                Welcome back{user?.fullName ? `, ${user.fullName}` : ''}. Live summary synced with
                MongoDB.
              </p>
            </div>

            <div className="d-flex flex-wrap gap-2">
              <button
                type="button"
                className="btn btn-outline-navy btn-sm px-3"
                onClick={loadDashboard}
                disabled={loading}
              >
                {loading ? 'Refreshing...' : 'Refresh'}
              </button>
              <Link to="/students" state={{ openModal: true }} className="btn btn-royal">
                + Add Student
              </Link>
              <Link to="/rooms" state={{ openModal: true }} className="btn btn-outline-navy">
                + Add Room
              </Link>
              <Link to="/allocations" className="btn btn-navy">
                Allocate Room
              </Link>
            </div>
          </div>

          {error && (
            <div className="velora-alert velora-alert-danger" role="alert">
              <span>{error}</span>
              <button
                type="button"
                className="btn btn-sm btn-outline-danger"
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
                      <div className="velora-skeleton mb-3" style={{ width: '45%', height: 14 }} />
                      <div className="velora-skeleton mb-2" style={{ width: '35%', height: 34 }} />
                      <div className="velora-skeleton" style={{ width: '60%', height: 12 }} />
                    </div>
                  </div>
                ))}
              </div>
              <div className="velora-card p-5 text-center text-secondary">
                Loading live statistics from MongoDB...
              </div>
            </>
          ) : (
            <>
              {/* 4 KPI Cards */}
              <div className="row g-3 mb-4">
                <div className="col-sm-6 col-xl-3">
                  <div className="velora-kpi-card kpi-navy">
                    <div className="d-flex justify-content-between align-items-start mb-3">
                      <span className="small fw-semibold text-secondary">Total Students</span>
                      <span className="velora-kpi-icon icon-navy" aria-hidden="true">
                        <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                          <path d="M16 21v-2a4 4 0 0 0-4-4H6a4 4 0 0 0-4 4v2" />
                          <circle cx="9" cy="7" r="4" />
                        </svg>
                      </span>
                    </div>
                    <div className="velora-kpi-value tabular-nums mb-1">{stats.totalStudents}</div>
                    <small className="text-secondary">Registered residents</small>
                  </div>
                </div>

                <div className="col-sm-6 col-xl-3">
                  <div className="velora-kpi-card">
                    <div className="d-flex justify-content-between align-items-start mb-3">
                      <span className="small fw-semibold text-secondary">Total Rooms</span>
                      <span className="velora-kpi-icon" aria-hidden="true">
                        <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                          <path d="M3 7v11m0-4h18m0 4v-8a2 2 0 0 0-2-2H5a2 2 0 0 0-2 2" />
                        </svg>
                      </span>
                    </div>
                    <div className="velora-kpi-value tabular-nums mb-1" style={{ color: '#1D4ED8' }}>
                      {stats.totalRooms}
                    </div>
                    <small className="text-secondary">{stats.totalBeds} total bed capacity</small>
                  </div>
                </div>

                <div className="col-sm-6 col-xl-3">
                  <div className="velora-kpi-card kpi-success">
                    <div className="d-flex justify-content-between align-items-start mb-3">
                      <span className="small fw-semibold text-secondary">Available Rooms</span>
                      <span className="velora-kpi-icon icon-success" aria-hidden="true">
                        <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                          <polyline points="20 6 9 17 4 12" />
                        </svg>
                      </span>
                    </div>
                    <div className="velora-kpi-value tabular-nums text-success mb-1">
                      {stats.availableRooms}
                    </div>
                    <small className="text-secondary">{availableBeds} open bed(s) ready</small>
                  </div>
                </div>

                <div className="col-sm-6 col-xl-3">
                  <div className="velora-kpi-card kpi-amber">
                    <div className="d-flex justify-content-between align-items-start mb-3">
                      <span className="small fw-semibold text-secondary">Occupied Rooms</span>
                      <span className="velora-kpi-icon icon-amber" aria-hidden="true">
                        <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                          <rect x="3" y="4" width="18" height="16" rx="2" />
                          <path d="M9 12h6" />
                        </svg>
                      </span>
                    </div>
                    <div className="velora-kpi-value tabular-nums mb-1" style={{ color: '#B45309' }}>
                      {stats.occupiedRooms}
                    </div>
                    <small className="text-secondary">
                      {stats.occupiedBeds} active bed(s) occupied
                    </small>
                  </div>
                </div>
              </div>

              {/* Bed Utilization & Quick Actions Row */}
              <div className="row g-4 mb-4">
                <div className="col-lg-7">
                  <div className="velora-card p-4 h-100">
                    <div className="d-flex justify-content-between align-items-center mb-3">
                      <div>
                        <h5 className="fw-bold mb-1">Hostel Bed Utilization</h5>
                        <p className="small text-secondary mb-0">
                          Calculated directly from MongoDB room capacities and active allocations
                        </p>
                      </div>
                      <span className="velora-pill velora-pill-brand tabular-nums">
                        {bedOccupancyPercent}% Occupied
                      </span>
                    </div>

                    <div className="velora-occupancy-bar-track mb-3" role="progressbar" aria-valuenow={bedOccupancyPercent} aria-valuemin="0" aria-valuemax="100">
                      <div
                        className="velora-occupancy-bar-fill"
                        style={{ width: `${bedOccupancyPercent}%` }}
                      />
                    </div>

                    <div className="row g-3 pt-2">
                      <div className="col-6 col-sm-3">
                        <div className="p-3 rounded-3 bg-light border">
                          <div className="small text-secondary">Total Beds</div>
                          <div className="fw-bold fs-5 tabular-nums">{stats.totalBeds}</div>
                        </div>
                      </div>
                      <div className="col-6 col-sm-3">
                        <div className="p-3 rounded-3 bg-light border">
                          <div className="small text-secondary">Occupied Beds</div>
                          <div className="fw-bold fs-5 tabular-nums text-primary">
                            {stats.occupiedBeds}
                          </div>
                        </div>
                      </div>
                      <div className="col-6 col-sm-3">
                        <div className="p-3 rounded-3 bg-light border">
                          <div className="small text-secondary">Full Rooms</div>
                          <div className="fw-bold fs-5 tabular-nums text-danger">
                            {stats.fullRooms ?? 0}
                          </div>
                        </div>
                      </div>
                      <div className="col-6 col-sm-3">
                        <div className="p-3 rounded-3 bg-light border">
                          <div className="small text-secondary">Active Leases</div>
                          <div className="fw-bold fs-5 tabular-nums text-success">
                            {stats.activeAllocations ?? 0}
                          </div>
                        </div>
                      </div>
                    </div>
                  </div>
                </div>

                <div className="col-lg-5">
                  <div className="velora-card p-4 h-100">
                    <h5 className="fw-bold mb-1">Quick Actions</h5>
                    <p className="small text-secondary mb-3">
                      Jump straight into core daily operations
                    </p>

                    <div className="d-flex flex-column gap-2">
                      <Link
                        to="/students"
                        state={{ openModal: true }}
                        className="velora-quick-action-tile"
                      >
                        <div>
                          <div className="fw-semibold">Register New Student</div>
                          <small className="text-secondary">Add profile, CNIC, and contact info</small>
                        </div>
                        <span className="fw-bold text-primary">&rarr;</span>
                      </Link>

                      <Link
                        to="/rooms"
                        state={{ openModal: true }}
                        className="velora-quick-action-tile"
                      >
                        <div>
                          <div className="fw-semibold">Create Hostel Room</div>
                          <small className="text-secondary">Define capacity, type, and monthly fee</small>
                        </div>
                        <span className="fw-bold text-primary">&rarr;</span>
                      </Link>

                      <Link to="/allocations" className="velora-quick-action-tile">
                        <div>
                          <div className="fw-semibold">Assign or Release Bed</div>
                          <small className="text-secondary">Allocate rooms or free occupied beds</small>
                        </div>
                        <span className="fw-bold text-primary">&rarr;</span>
                      </Link>
                    </div>
                  </div>
                </div>
              </div>

              {/* Recent Activity Tables */}
              <div className="row g-4">
                <div className="col-lg-6">
                  <div className="velora-card h-100">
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
                                    className="btn btn-sm btn-royal"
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
                  </div>
                </div>

                <div className="col-lg-6">
                  <div className="velora-card h-100">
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
                                  <Link to="/allocations" className="btn btn-sm btn-royal">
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
                  </div>
                </div>
              </div>
            </>
          )}
        </div>
      </main>
    </div>
  );
}

export default Dashboard;
