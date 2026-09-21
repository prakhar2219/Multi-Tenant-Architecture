import React, { useState, useEffect } from 'react';

const TIME_OPTIONS = [
  '07:00 AM', '07:30 AM', '08:00 AM', '08:30 AM', '09:00 AM', '09:30 AM',
  '10:00 AM', '10:30 AM', '11:00 AM', '11:30 AM', '12:00 PM', '12:30 PM',
  '01:00 PM', '01:30 PM', '02:00 PM', '02:30 PM', '03:00 PM', '03:30 PM',
  '04:00 PM', '04:30 PM', '05:00 PM', '05:30 PM', '06:00 PM', '06:30 PM',
  '07:00 PM', '07:30 PM', '08:00 PM', '08:30 PM', '09:00 PM'
];

const DEFAULT_SCHEDULE = [
  { day: 'Monday', isOpen: true, openingTime: '09:00 AM', closingTime: '06:00 PM' },
  { day: 'Tuesday', isOpen: true, openingTime: '09:00 AM', closingTime: '06:00 PM' },
  { day: 'Wednesday', isOpen: true, openingTime: '09:00 AM', closingTime: '06:00 PM' },
  { day: 'Thursday', isOpen: true, openingTime: '09:00 AM', closingTime: '06:00 PM' },
  { day: 'Friday', isOpen: true, openingTime: '09:00 AM', closingTime: '06:00 PM' },
  { day: 'Saturday', isOpen: true, openingTime: '09:00 AM', closingTime: '02:00 PM' },
  { day: 'Sunday', isOpen: false, openingTime: '--', closingTime: '--' }
];

export default function BranchOperatingHoursView({
  schedule = [],
  onSaveSchedule,
  savingSchedule,
  holidays = [],
  onAddHoliday,
  onEditHoliday,
  onDeleteHoliday
}) {
  const [localSchedule, setLocalSchedule] = useState(() => {
    if (schedule && schedule.length > 0) return schedule;
    return DEFAULT_SCHEDULE;
  });

  const [activeMenuId, setActiveMenuId] = useState(null);
  const [currentPage, setCurrentPage] = useState(1);
  const itemsPerPage = 7;

  useEffect(() => {
    if (schedule && schedule.length > 0) {
      setLocalSchedule(schedule);
    }
  }, [schedule]);

  const handleToggleDay = (index) => {
    setLocalSchedule(prev => {
      const updated = [...prev];
      const item = { ...updated[index] };
      item.isOpen = !item.isOpen;
      if (item.isOpen) {
        if (item.openingTime === '--' || !item.openingTime) item.openingTime = '09:00 AM';
        if (item.closingTime === '--' || !item.closingTime) item.closingTime = item.day === 'Saturday' ? '02:00 PM' : '06:00 PM';
      } else {
        item.openingTime = '--';
        item.closingTime = '--';
      }
      updated[index] = item;
      return updated;
    });
  };

  const handleTimeChange = (index, field, val) => {
    setLocalSchedule(prev => {
      const updated = [...prev];
      updated[index] = { ...updated[index], [field]: val };
      return updated;
    });
  };

  const handleReset = () => {
    setLocalSchedule(DEFAULT_SCHEDULE);
  };

  const handleSave = () => {
    onSaveSchedule(localSchedule);
  };

  // Format date helper
  const formatHolidayDate = (dateVal) => {
    if (!dateVal) return '';
    const d = new Date(dateVal);
    const months = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
    return `${months[d.getUTCMonth()]} ${d.getUTCDate()}, ${d.getUTCFullYear()}`;
  };

  const totalPages = Math.ceil(holidays.length / itemsPerPage) || 1;
  const displayedHolidays = holidays.slice((currentPage - 1) * itemsPerPage, currentPage * itemsPerPage);

  return (
    <div className="b-hours-holidays-grid" onClick={() => setActiveMenuId(null)}>
      {/* Left Card: Operating Hours */}
      <div className="b-card">
        <div className="b-card-header">
          <div className="b-card-header-left">
            <div className="b-card-icon-circle">
              <svg width="20" height="20" fill="none" stroke="currentColor" strokeWidth="2.2" viewBox="0 0 24 24">
                <circle cx="12" cy="12" r="10" />
                <polyline points="12 6 12 12 16 14" />
              </svg>
            </div>
            <div>
              <h3 style={{ margin: '0 0 2px 0', fontSize: '1.18rem', fontWeight: '800', color: '#0F172A' }}>
                Operating Hours
              </h3>
              <p style={{ margin: 0, fontSize: '0.84rem', color: '#64748B' }}>
                Set your branch working hours and availability.
              </p>
            </div>
          </div>
        </div>

        <table className="b-hours-table">
          <thead>
            <tr>
              <th style={{ width: '28%' }}>Day</th>
              <th style={{ width: '28%' }}>Opening Time</th>
              <th style={{ width: '28%' }}>Closing Time</th>
              <th style={{ width: '16%' }}>Status</th>
            </tr>
          </thead>
          <tbody>
            {localSchedule.map((item, index) => (
              <tr key={item.day || index}>
                <td style={{ fontWeight: '600' }}>{item.day}</td>
                <td>
                  <select
                    className="b-select-time"
                    value={item.openingTime}
                    disabled={!item.isOpen}
                    onChange={(e) => handleTimeChange(index, 'openingTime', e.target.value)}
                  >
                    {!item.isOpen && <option value="--">--</option>}
                    {TIME_OPTIONS.map(t => (
                      <option key={t} value={t}>{t}</option>
                    ))}
                  </select>
                </td>
                <td>
                  <select
                    className="b-select-time"
                    value={item.closingTime}
                    disabled={!item.isOpen}
                    onChange={(e) => handleTimeChange(index, 'closingTime', e.target.value)}
                  >
                    {!item.isOpen && <option value="--">--</option>}
                    {TIME_OPTIONS.map(t => (
                      <option key={t} value={t}>{t}</option>
                    ))}
                  </select>
                </td>
                <td>
                  <div
                    className="b-toggle-container"
                    onClick={() => handleToggleDay(index)}
                  >
                    <div className={`b-toggle ${item.isOpen ? 'active' : ''}`}>
                      <div className="b-toggle-knob" />
                    </div>
                    <span className={`b-toggle-label ${item.isOpen ? 'open' : 'closed'}`}>
                      {item.isOpen ? 'Open' : 'Closed'}
                    </span>
                  </div>
                </td>
              </tr>
            ))}
          </tbody>
        </table>

        {/* Info notice */}
        <div className="b-info-box">
          <svg width="18" height="18" fill="none" stroke="currentColor" strokeWidth="2.2" viewBox="0 0 24 24" style={{ flexShrink: 0, marginTop: '1px' }}>
            <circle cx="12" cy="12" r="10" />
            <line x1="12" y1="16" x2="12" y2="12" />
            <line x1="12" y1="8" x2="12.01" y2="8" />
          </svg>
          <div>
            These hours determine when appointments can be booked and when staff will be available for scheduling.
          </div>
        </div>

        {/* Footer actions */}
        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'flex-end', gap: '12px' }}>
          <button
            type="button"
            className="b-btn-outline"
            onClick={handleReset}
          >
            Reset
          </button>
          <button
            type="button"
            className="b-btn-primary"
            onClick={handleSave}
            disabled={savingSchedule}
          >
            {savingSchedule ? 'Saving...' : 'Save Changes'}
          </button>
        </div>
      </div>

      {/* Right Card: Holidays */}
      <div className="b-card">
        <div className="b-card-header">
          <div className="b-card-header-left">
            <div className="b-card-icon-circle">
              <svg width="20" height="20" fill="none" stroke="currentColor" strokeWidth="2.2" viewBox="0 0 24 24">
                <rect x="3" y="4" width="18" height="18" rx="2" ry="2" />
                <line x1="16" y1="2" x2="16" y2="6" />
                <line x1="8" y1="2" x2="8" y2="6" />
                <line x1="3" y1="10" x2="21" y2="10" />
              </svg>
            </div>
            <div>
              <h3 style={{ margin: '0 0 2px 0', fontSize: '1.18rem', fontWeight: '800', color: '#0F172A' }}>
                Holidays
              </h3>
              <p style={{ margin: 0, fontSize: '0.84rem', color: '#64748B' }}>
                Add branch holidays to avoid scheduling appointments on these days.
              </p>
            </div>
          </div>
          <button
            type="button"
            className="b-btn-primary"
            style={{ padding: '8px 14px', fontSize: '0.86rem' }}
            onClick={onAddHoliday}
          >
            + Add Holiday
          </button>
        </div>

        <table className="b-holidays-table">
          <thead>
            <tr>
              <th style={{ width: '32%' }}>Date</th>
              <th style={{ width: '18%' }}>Day</th>
              <th style={{ width: '40%' }}>Holiday Name</th>
              <th style={{ width: '10%', textAlign: 'center' }}>Actions</th>
            </tr>
          </thead>
          <tbody>
            {displayedHolidays.length > 0 ? (
              displayedHolidays.map((h) => (
                <tr key={h._id || h.name}>
                  <td style={{ fontWeight: '600' }}>{formatHolidayDate(h.date)}</td>
                  <td style={{ color: '#64748B', fontWeight: '500' }}>{h.day || 'Mon'}</td>
                  <td style={{ fontWeight: '600', color: '#0F172A' }}>{h.name}</td>
                  <td style={{ textAlign: 'center', position: 'relative' }}>
                    <button
                      type="button"
                      className="b-actions-btn"
                      onClick={(e) => {
                        e.stopPropagation();
                        setActiveMenuId(activeMenuId === h._id ? null : h._id);
                      }}
                    >
                      ⋮
                    </button>

                    {activeMenuId === h._id && (
                      <div className="b-menu-dropdown" onClick={(e) => e.stopPropagation()}>
                        <button
                          type="button"
                          className="b-menu-item"
                          onClick={() => {
                            setActiveMenuId(null);
                            onEditHoliday(h);
                          }}
                        >
                          ✏️ Edit
                        </button>
                        <button
                          type="button"
                          className="b-menu-item delete"
                          onClick={() => {
                            setActiveMenuId(null);
                            onDeleteHoliday(h._id);
                          }}
                        >
                          🗑️ Delete
                        </button>
                      </div>
                    )}
                  </td>
                </tr>
              ))
            ) : (
              <tr>
                <td colSpan="4" style={{ textAlign: 'center', padding: '32px 16px', color: '#94A3B8' }}>
                  No holidays added for this branch yet.
                </td>
              </tr>
            )}
          </tbody>
        </table>

        {/* Holidays Pagination */}
        <div className="b-pagination">
          <span>
            Showing {holidays.length > 0 ? (currentPage - 1) * itemsPerPage + 1 : 0} to{' '}
            {Math.min(currentPage * itemsPerPage, holidays.length)} of {holidays.length} holidays
          </span>
          <div style={{ display: 'flex', gap: '6px' }}>
            <button
              type="button"
              className="b-page-btn"
              disabled={currentPage <= 1}
              onClick={() => setCurrentPage(p => Math.max(1, p - 1))}
            >
              ‹
            </button>
            <button type="button" className="b-page-btn active">
              {currentPage}
            </button>
            <button
              type="button"
              className="b-page-btn"
              disabled={currentPage >= totalPages}
              onClick={() => setCurrentPage(p => Math.min(totalPages, p + 1))}
            >
              ›
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
