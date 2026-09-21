import React, { useState } from 'react';

export default function BranchHolidaysView({
  holidays = [],
  onAddHoliday,
  onEditHoliday,
  onDeleteHoliday
}) {
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedType, setSelectedType] = useState('All');
  const [activeMenuId, setActiveMenuId] = useState(null);

  const formatHolidayDate = (dateVal) => {
    if (!dateVal) return '';
    const d = new Date(dateVal);
    const months = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
    return `${months[d.getUTCMonth()]} ${d.getUTCDate()}, ${d.getUTCFullYear()}`;
  };

  const filteredHolidays = holidays.filter(h => {
    const matchesSearch = !searchTerm || h.name.toLowerCase().includes(searchTerm.toLowerCase());
    const matchesType = selectedType === 'All' || h.type === selectedType;
    return matchesSearch && matchesType;
  });

  return (
    <div className="b-content-panel" onClick={() => setActiveMenuId(null)}>
      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '24px' }}>
        <div>
          <h2 className="b-section-title">Branch Holidays</h2>
          <p className="b-section-subtitle">
            Manage holidays and clinic closure dates to prevent patient booking during closures.
          </p>
        </div>
        <button
          type="button"
          className="b-btn-primary"
          onClick={onAddHoliday}
        >
          + Add Holiday
        </button>
      </div>

      {/* Filter and Search */}
      <div style={{ display: 'flex', gap: '14px', marginBottom: '20px', flexWrap: 'wrap' }}>
        <input
          type="text"
          className="b-form-input"
          style={{ maxWidth: '300px' }}
          placeholder="🔍 Search holiday name..."
          value={searchTerm}
          onChange={(e) => setSearchTerm(e.target.value)}
        />
        <select
          className="b-form-input"
          style={{ maxWidth: '200px' }}
          value={selectedType}
          onChange={(e) => setSelectedType(e.target.value)}
        >
          <option value="All">All Holiday Types</option>
          <option value="National Holiday">National Holiday</option>
          <option value="Regional Holiday">Regional Holiday</option>
          <option value="Clinic Holiday">Clinic Holiday</option>
          <option value="Optional Holiday">Optional Holiday</option>
        </select>
      </div>

      {/* Holidays Full Table */}
      <table className="b-holidays-table">
        <thead>
          <tr>
            <th style={{ width: '22%' }}>Date</th>
            <th style={{ width: '12%' }}>Day</th>
            <th style={{ width: '28%' }}>Holiday Name</th>
            <th style={{ width: '18%' }}>Type</th>
            <th style={{ width: '12%' }}>Status</th>
            <th style={{ width: '8%', textAlign: 'center' }}>Actions</th>
          </tr>
        </thead>
        <tbody>
          {filteredHolidays.length > 0 ? (
            filteredHolidays.map((h) => {
              const isUpcoming = new Date(h.date) >= new Date();
              return (
                <tr key={h._id || h.name}>
                  <td style={{ fontWeight: '700' }}>{formatHolidayDate(h.date)}</td>
                  <td style={{ color: '#64748B', fontWeight: '500' }}>{h.day || 'Mon'}</td>
                  <td style={{ fontWeight: '600', color: '#0F172A' }}>
                    {h.name}
                    {h.description && (
                      <div style={{ fontSize: '0.78rem', color: '#94A3B8', marginTop: '2px' }}>
                        {h.description}
                      </div>
                    )}
                  </td>
                  <td>
                    <span style={{ fontSize: '0.82rem', padding: '4px 8px', borderRadius: '6px', background: '#F1F5F9', color: '#475569', fontWeight: '600' }}>
                      {h.type || 'National'}
                    </span>
                  </td>
                  <td>
                    <span style={{
                      fontSize: '0.8rem',
                      padding: '3px 10px',
                      borderRadius: '12px',
                      fontWeight: '700',
                      background: isUpcoming ? '#ECFDF5' : '#F1F5F9',
                      color: isUpcoming ? '#059669' : '#64748B'
                    }}>
                      {isUpcoming ? 'Upcoming' : 'Passed'}
                    </span>
                  </td>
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
              );
            })
          ) : (
            <tr>
              <td colSpan="6" style={{ textAlign: 'center', padding: '36px 16px', color: '#94A3B8' }}>
                No holidays matching the filter.
              </td>
            </tr>
          )}
        </tbody>
      </table>
    </div>
  );
}
