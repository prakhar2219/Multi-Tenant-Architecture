import React, { useState, useEffect } from 'react';

export default function HolidayModal({
  isOpen,
  onClose,
  onSave,
  initialHoliday = null
}) {
  const isEdit = Boolean(initialHoliday);
  const [name, setName] = useState('');
  const [date, setDate] = useState('');
  const [type, setType] = useState('National Holiday');
  const [description, setDescription] = useState('');
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    if (initialHoliday) {
      setName(initialHoliday.name || '');
      const d = initialHoliday.date ? new Date(initialHoliday.date).toISOString().split('T')[0] : '';
      setDate(d);
      setType(initialHoliday.type || 'National Holiday');
      setDescription(initialHoliday.description || '');
    } else {
      setName('');
      setDate(new Date().toISOString().split('T')[0]);
      setType('National Holiday');
      setDescription('');
    }
  }, [initialHoliday, isOpen]);

  if (!isOpen) return null;

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!name || !date) {
      alert('Please fill in holiday name and date');
      return;
    }

    setLoading(true);
    try {
      const selectedDate = new Date(date);
      const day = selectedDate.toLocaleDateString('en-US', { weekday: 'short' });
      await onSave({
        ...(initialHoliday ? { _id: initialHoliday._id } : {}),
        name,
        date,
        day,
        type,
        description
      });
      onClose();
    } catch (err) {
      alert(err.message || 'Failed to save holiday');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="b-modal-backdrop" onClick={onClose}>
      <div className="b-modal-card" onClick={(e) => e.stopPropagation()}>
        <div className="b-modal-header">
          <h3>{isEdit ? '✏️ Edit Branch Holiday' : '➕ Add Branch Holiday'}</h3>
          <button className="b-modal-close-btn" onClick={onClose}>✕</button>
        </div>

        <form onSubmit={handleSubmit}>
          <div className="b-modal-body">
            <div className="b-form-group">
              <label className="b-form-label">
                Holiday Name <span className="req">*</span>
              </label>
              <input
                type="text"
                className="b-form-input"
                value={name}
                onChange={(e) => setName(e.target.value)}
                placeholder="e.g. Diwali, Gandhi Jayanti"
                required
              />
            </div>

            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '14px' }}>
              <div className="b-form-group">
                <label className="b-form-label">
                  Date <span className="req">*</span>
                </label>
                <input
                  type="date"
                  className="b-form-input"
                  value={date}
                  onChange={(e) => setDate(e.target.value)}
                  required
                />
              </div>

              <div className="b-form-group">
                <label className="b-form-label">Holiday Type</label>
                <select
                  className="b-form-input"
                  value={type}
                  onChange={(e) => setType(e.target.value)}
                >
                  <option value="National Holiday">National Holiday</option>
                  <option value="Regional Holiday">Regional Holiday</option>
                  <option value="Clinic Holiday">Clinic Holiday</option>
                  <option value="Optional Holiday">Optional Holiday</option>
                </select>
              </div>
            </div>

            <div className="b-form-group">
              <label className="b-form-label">Description / Remarks (Optional)</label>
              <textarea
                className="b-form-input b-form-textarea"
                rows="2"
                value={description}
                onChange={(e) => setDescription(e.target.value)}
                placeholder="e.g. Branch operations suspended for festival"
              />
            </div>
          </div>

          <div className="b-modal-footer">
            <button type="button" className="b-btn-outline" onClick={onClose}>
              Cancel
            </button>
            <button type="submit" className="b-btn-primary" disabled={loading}>
              {loading ? 'Saving...' : isEdit ? 'Save Changes' : '✓ Add Holiday'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
