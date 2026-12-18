import { useState } from 'react';
import { AnimatePresence, motion, useReducedMotion } from 'framer-motion';

const PREVIEW_TABS = [
  { id: 'overview', label: 'Overview' },
  { id: 'rooms', label: 'Rooms' },
  { id: 'allocations', label: 'Bed Sync' },
];

const OVERVIEW_ROWS = [
  { room: 'Room A-101 · Single', resident: 'Ayesha Siddiqui', status: 'Occupied' },
  { room: 'Room B-204 · Double', resident: 'Hamza Tariq · 1/2 Beds', status: 'Available' },
  { room: 'Room C-308 · Triple', resident: 'Bilal Ahmed · 2/3 Beds', status: 'Available' },
];

const ROOM_ROWS = [
  { room: 'A-101 (Single)', occupancy: '1 / 1 Beds', pct: 100, tag: 'Full' },
  { room: 'B-204 (Double)', occupancy: '1 / 2 Beds', pct: 50, tag: '1 Open' },
  { room: 'C-308 (Triple)', occupancy: '2 / 3 Beds', pct: 67, tag: '1 Open' },
];

const ALLOCATION_ROWS = [
  { student: 'Zainab Fatima', detail: 'Assigned to B-204 · PKR 16,500/mo', state: 'Active' },
  { student: 'Usman Khalid', detail: 'Assigned to A-101 · PKR 22,000/mo', state: 'Active' },
  { student: 'Saad Mahmood', detail: 'Bed released · Room C-308 updated', state: 'Released' },
];

function DashboardPreview() {
  const [activeTab, setActiveTab] = useState('overview');
  const shouldReduceMotion = useReducedMotion();

  return (
    <motion.div
      className="bw-preview-shell"
      initial={shouldReduceMotion ? { opacity: 1 } : { opacity: 0, y: 22 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.55, delay: 0.15, ease: [0.22, 1, 0.36, 1] }}
      whileHover={shouldReduceMotion ? undefined : { y: -3 }}
    >
      {/* Window Chrome Header */}
      <div className="bw-preview-topbar">
        <div className="d-flex align-items-center gap-2">
          <div className="bw-preview-dots" aria-hidden="true">
            <span />
            <span />
            <span />
          </div>
          <span className="bw-preview-url bw-mono d-none d-sm-inline-block">
            velora.admin/dashboard
          </span>
        </div>

        {/* Interactive Preview Switcher */}
        <div className="bw-preview-tabs" role="tablist" aria-label="Dashboard preview tabs">
          {PREVIEW_TABS.map((tab) => {
            const isSelected = activeTab === tab.id;
            return (
              <button
                key={tab.id}
                type="button"
                role="tab"
                aria-selected={isSelected}
                className={`bw-preview-tab ${isSelected ? 'active' : ''}`}
                onClick={() => setActiveTab(tab.id)}
              >
                {isSelected && (
                  <motion.span
                    layoutId="veloraPreviewTabPill"
                    className="bw-preview-tab-pill"
                    transition={{ type: 'spring', stiffness: 420, damping: 32 }}
                  />
                )}
                {tab.label}
              </button>
            );
          })}
        </div>
      </div>

      {/* Preview Body */}
      <div className="bw-preview-body">
        <div className="d-flex justify-content-between align-items-center mb-3">
          <div>
            <div className="fw-bold small" style={{ color: '#09090b' }}>
              Hostel Operations Console
            </div>
            <div style={{ fontSize: '0.73rem', color: '#71717a' }}>
              Interactive workspace preview
            </div>
          </div>
          <span className="bw-preview-chip bw-preview-chip-dark bw-mono">
            MongoDB Sync Active
          </span>
        </div>

        <AnimatePresence mode="wait">
          {activeTab === 'overview' && (
            <motion.div
              key="overview"
              initial={shouldReduceMotion ? { opacity: 1 } : { opacity: 0, y: 8 }}
              animate={{ opacity: 1, y: 0 }}
              exit={shouldReduceMotion ? { opacity: 0 } : { opacity: 0, y: -6 }}
              transition={{ duration: 0.22 }}
            >
              <div className="row g-2 mb-3">
                <div className="col-6 col-sm-3">
                  <div className="bw-preview-kpi">
                    <div className="bw-preview-kpi-label">Students</div>
                    <div className="bw-preview-kpi-num bw-mono">148</div>
                  </div>
                </div>
                <div className="col-6 col-sm-3">
                  <div className="bw-preview-kpi">
                    <div className="bw-preview-kpi-label">Rooms</div>
                    <div className="bw-preview-kpi-num bw-mono">42</div>
                  </div>
                </div>
                <div className="col-6 col-sm-3">
                  <div className="bw-preview-kpi">
                    <div className="bw-preview-kpi-label">Open Beds</div>
                    <div className="bw-preview-kpi-num bw-mono">14</div>
                  </div>
                </div>
                <div className="col-6 col-sm-3">
                  <div className="bw-preview-kpi">
                    <div className="bw-preview-kpi-label">Occupied</div>
                    <div className="bw-preview-kpi-num bw-mono">91%</div>
                  </div>
                </div>
              </div>

              <div className="bw-preview-kpi mb-3">
                <div className="d-flex justify-content-between align-items-center mb-2">
                  <span className="bw-preview-kpi-label mb-0">Hostel Bed Utilization</span>
                  <span className="bw-mono fw-bold" style={{ fontSize: '0.78rem' }}>
                    148 / 162 Beds
                  </span>
                </div>
                <div className="bw-preview-bar-track">
                  <motion.div
                    className="bw-preview-bar-fill"
                    initial={shouldReduceMotion ? { width: '91%' } : { width: '0%' }}
                    animate={{ width: '91%' }}
                    transition={{ duration: 0.75, ease: [0.22, 1, 0.36, 1] }}
                  />
                </div>
              </div>

              <div className="d-flex flex-column gap-2">
                {OVERVIEW_ROWS.map((row) => (
                  <div key={row.room} className="bw-preview-ledger-row">
                    <div>
                      <div className="fw-semibold" style={{ color: '#09090b' }}>{row.room}</div>
                      <div style={{ fontSize: '0.72rem', color: '#71717a' }}>{row.resident}</div>
                    </div>
                    <span
                      className={`bw-preview-chip ${
                        row.status === 'Occupied' ? 'bw-preview-chip-dark' : ''
                      }`}
                    >
                      {row.status}
                    </span>
                  </div>
                ))}
              </div>
            </motion.div>
          )}

          {activeTab === 'rooms' && (
            <motion.div
              key="rooms"
              initial={shouldReduceMotion ? { opacity: 1 } : { opacity: 0, y: 8 }}
              animate={{ opacity: 1, y: 0 }}
              exit={shouldReduceMotion ? { opacity: 0 } : { opacity: 0, y: -6 }}
              transition={{ duration: 0.22 }}
              className="d-flex flex-column gap-2"
            >
              {ROOM_ROWS.map((r) => (
                <div key={r.room} className="bw-preview-kpi">
                  <div className="d-flex justify-content-between align-items-center mb-2">
                    <div>
                      <div className="fw-semibold small">{r.room}</div>
                      <div className="bw-mono" style={{ fontSize: '0.72rem', color: '#71717a' }}>
                        {r.occupancy}
                      </div>
                    </div>
                    <span
                      className={`bw-preview-chip ${r.pct === 100 ? 'bw-preview-chip-dark' : ''}`}
                    >
                      {r.tag}
                    </span>
                  </div>
                  <div className="bw-preview-bar-track">
                    <motion.div
                      className="bw-preview-bar-fill"
                      initial={shouldReduceMotion ? { width: `${r.pct}%` } : { width: '0%' }}
                      animate={{ width: `${r.pct}%` }}
                      transition={{ duration: 0.55, ease: [0.22, 1, 0.36, 1] }}
                    />
                  </div>
                </div>
              ))}
            </motion.div>
          )}

          {activeTab === 'allocations' && (
            <motion.div
              key="allocations"
              initial={shouldReduceMotion ? { opacity: 1 } : { opacity: 0, y: 8 }}
              animate={{ opacity: 1, y: 0 }}
              exit={shouldReduceMotion ? { opacity: 0 } : { opacity: 0, y: -6 }}
              transition={{ duration: 0.22 }}
              className="d-flex flex-column gap-2"
            >
              {ALLOCATION_ROWS.map((item) => (
                <div key={item.student} className="bw-preview-ledger-row">
                  <div>
                    <div className="fw-semibold">{item.student}</div>
                    <div style={{ fontSize: '0.72rem', color: '#71717a' }}>{item.detail}</div>
                  </div>
                  <span
                    className={`bw-preview-chip ${
                      item.state === 'Active' ? 'bw-preview-chip-dark' : ''
                    }`}
                  >
                    {item.state}
                  </span>
                </div>
              ))}
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    </motion.div>
  );
}

export default DashboardPreview;
