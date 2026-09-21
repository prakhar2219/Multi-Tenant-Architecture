import React, { useState } from 'react';

// ==========================================
// 1. ADD LEAVE MODAL
// ==========================================
export function AddLeaveModal({ therapist, onClose, onSave }) {
  const todayStr = new Date().toISOString().split('T')[0];
  const [startDate, setStartDate] = useState(todayStr);
  const [endDate, setEndDate] = useState(todayStr);
  const [reason, setReason] = useState('Personal');
  const [leaveType, setLeaveType] = useState('Personal');
  const [status, setStatus] = useState('Approved');
  const [submitting, setSubmitting] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!startDate || !endDate) return;
    setSubmitting(true);
    await onSave({ startDate, endDate, reason, leaveType, status });
    setSubmitting(false);
    onClose();
  };

  return (
    <div style={modalBackdropStyle} onClick={onClose}>
      <div style={modalCardStyle} onClick={e => e.stopPropagation()}>
        <div style={modalHeaderStyle}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
            <span style={{ fontSize: '1.2rem' }}>🏖️</span>
            <h3 style={{ margin: 0, fontSize: '1.1rem', fontWeight: '800', color: '#0F172A' }}>
              Add Leave for {therapist.name}
            </h3>
          </div>
          <button onClick={onClose} style={closeButtonStyle}>✕</button>
        </div>

        <form onSubmit={handleSubmit} style={{ padding: '24px', display: 'flex', flexDirection: 'column', gap: '16px' }}>
          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '14px' }}>
            <div>
              <label style={labelStyle}>Start Date *</label>
              <input
                type="date"
                required
                value={startDate}
                onChange={e => setStartDate(e.target.value)}
                style={inputStyle}
              />
            </div>
            <div>
              <label style={labelStyle}>End Date *</label>
              <input
                type="date"
                required
                value={endDate}
                onChange={e => setEndDate(e.target.value)}
                style={inputStyle}
              />
            </div>
          </div>

          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '14px' }}>
            <div>
              <label style={labelStyle}>Leave Type</label>
              <select value={leaveType} onChange={e => setLeaveType(e.target.value)} style={inputStyle}>
                <option value="Personal">Personal Leave</option>
                <option value="Sick Leave">Sick Leave</option>
                <option value="Conference">Medical Conference</option>
                <option value="Holiday">Annual Holiday</option>
              </select>
            </div>
            <div>
              <label style={labelStyle}>Initial Status</label>
              <select value={status} onChange={e => setStatus(e.target.value)} style={inputStyle}>
                <option value="Approved">Approved (Blocks booking)</option>
                <option value="Pending">Pending Review</option>
                <option value="On Leave">On Leave (Immediate)</option>
              </select>
            </div>
          </div>

          <div>
            <label style={labelStyle}>Reason / Notes</label>
            <input
              type="text"
              placeholder="e.g. Attending orthopedic seminar"
              value={reason}
              onChange={e => setReason(e.target.value)}
              style={inputStyle}
            />
          </div>

          <div style={{ background: '#FEF3C7', padding: '12px 14px', borderRadius: '10px', fontSize: '0.8rem', color: '#92400E', border: '1px solid #FDE68A' }}>
            ℹ️ Approved leaves automatically block appointment booking for this therapist on the chosen dates.
          </div>

          <div style={{ display: 'flex', justifyContent: 'flex-end', gap: '10px', marginTop: '10px' }}>
            <button type="button" onClick={onClose} style={cancelBtnStyle}>Cancel</button>
            <button type="submit" disabled={submitting} style={primaryBtnStyle}>
              {submitting ? 'Saving...' : 'Add Leave'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}

// ==========================================
// 2. ASSIGN SERVICE MODAL
// ==========================================
export function AssignServiceModal({ therapist, serviceToEdit, onClose, onSave }) {
  const [name, setName] = useState(serviceToEdit ? serviceToEdit.name : '');
  const [duration, setDuration] = useState(serviceToEdit ? serviceToEdit.duration : 60);
  const [fee, setFee] = useState(serviceToEdit ? serviceToEdit.fee : (therapist.appointmentFee || 1000));
  const [status, setStatus] = useState(serviceToEdit ? serviceToEdit.status : 'Active');
  const [submitting, setSubmitting] = useState(false);

  const predefinedServices = [
    'Physiotherapy Session',
    'Post-Surgical Rehab',
    'Sports Injury Rehab',
    'Mobility Training',
    'Spine Care & Manual Therapy',
    'Pediatric Therapy',
    'Neurological Rehabilitation',
    'Occupational Therapy Assessment',
    'Speech & Language Therapy'
  ];

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!name) return;
    setSubmitting(true);
    await onSave({ name, duration: Number(duration), fee: Number(fee), status });
    setSubmitting(false);
    onClose();
  };

  return (
    <div style={modalBackdropStyle} onClick={onClose}>
      <div style={modalCardStyle} onClick={e => e.stopPropagation()}>
        <div style={modalHeaderStyle}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
            <span style={{ fontSize: '1.2rem' }}>🩺</span>
            <h3 style={{ margin: 0, fontSize: '1.1rem', fontWeight: '800', color: '#0F172A' }}>
              {serviceToEdit ? 'Edit Service' : 'Assign Service'} - {therapist.name}
            </h3>
          </div>
          <button onClick={onClose} style={closeButtonStyle}>✕</button>
        </div>

        <form onSubmit={handleSubmit} style={{ padding: '24px', display: 'flex', flexDirection: 'column', gap: '16px' }}>
          <div>
            <label style={labelStyle}>Service Name *</label>
            <input
              type="text"
              required
              placeholder="e.g. Sports Injury Rehab"
              value={name}
              onChange={e => setName(e.target.value)}
              list="suggested-services"
              style={inputStyle}
            />
            <datalist id="suggested-services">
              {predefinedServices.map((s, idx) => (
                <option key={idx} value={s} />
              ))}
            </datalist>
          </div>

          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '14px' }}>
            <div>
              <label style={labelStyle}>Duration (minutes)</label>
              <select value={duration} onChange={e => setDuration(e.target.value)} style={inputStyle}>
                <option value={30}>30 minutes</option>
                <option value={45}>45 minutes</option>
                <option value={60}>60 minutes</option>
                <option value={90}>90 minutes</option>
              </select>
            </div>
            <div>
              <label style={labelStyle}>Service Fee (₹) *</label>
              <input
                type="number"
                required
                min={0}
                step={50}
                value={fee}
                onChange={e => setFee(e.target.value)}
                style={inputStyle}
              />
            </div>
          </div>

          <div>
            <label style={labelStyle}>Status</label>
            <select value={status} onChange={e => setStatus(e.target.value)} style={inputStyle}>
              <option value="Active">Active</option>
              <option value="Inactive">Inactive</option>
            </select>
          </div>

          <div style={{ display: 'flex', justifyContent: 'flex-end', gap: '10px', marginTop: '10px' }}>
            <button type="button" onClick={onClose} style={cancelBtnStyle}>Cancel</button>
            <button type="submit" disabled={submitting} style={primaryBtnStyle}>
              {submitting ? 'Saving...' : serviceToEdit ? 'Save Changes' : 'Assign Service'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}

// ==========================================
// 3. EDIT DAY SCHEDULE MODAL
// ==========================================
export function EditDayScheduleModal({ therapist, daySchedule, onClose, onSave }) {
  const [startTime, setStartTime] = useState(daySchedule ? daySchedule.startTime : '9:00 AM');
  const [endTime, setEndTime] = useState(daySchedule ? daySchedule.endTime : '5:00 PM');
  const [breakStart, setBreakStart] = useState(daySchedule ? daySchedule.breakStart || '1:00 PM' : '1:00 PM');
  const [breakEnd, setBreakEnd] = useState(daySchedule ? daySchedule.breakEnd || '2:00 PM' : '2:00 PM');
  const [isWorking, setIsWorking] = useState(daySchedule ? daySchedule.isWorking : true);
  const [submitting, setSubmitting] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setSubmitting(true);
    const breakTimeStr = isWorking && breakStart && breakEnd ? `${breakStart} – ${breakEnd}` : '-';
    await onSave({
      day: daySchedule.day,
      startTime: isWorking ? startTime : '-',
      endTime: isWorking ? endTime : '-',
      breakTime: breakTimeStr,
      breakStart: isWorking ? breakStart : '',
      breakEnd: isWorking ? breakEnd : '',
      isWorking
    });
    setSubmitting(false);
    onClose();
  };

  return (
    <div style={modalBackdropStyle} onClick={onClose}>
      <div style={modalCardStyle} onClick={e => e.stopPropagation()}>
        <div style={modalHeaderStyle}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
            <span style={{ fontSize: '1.2rem' }}>🕒</span>
            <h3 style={{ margin: 0, fontSize: '1.1rem', fontWeight: '800', color: '#0F172A' }}>
              Edit Schedule - {daySchedule.day}
            </h3>
          </div>
          <button onClick={onClose} style={closeButtonStyle}>✕</button>
        </div>

        <form onSubmit={handleSubmit} style={{ padding: '24px', display: 'flex', flexDirection: 'column', gap: '16px' }}>
          <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', padding: '12px 16px', background: '#F8FAFC', borderRadius: '10px', border: '1px solid #E2E8F0' }}>
            <div>
              <div style={{ fontWeight: '700', fontSize: '0.88rem', color: '#0F172A' }}>Working Day Status</div>
              <div style={{ fontSize: '0.76rem', color: '#64748B' }}>Enable if therapist takes sessions on {daySchedule.day}</div>
            </div>
            <label style={{ display: 'flex', alignItems: 'center', cursor: 'pointer', gap: '8px' }}>
              <input
                type="checkbox"
                checked={isWorking}
                onChange={e => setIsWorking(e.target.checked)}
                style={{ width: '18px', height: '18px', accentColor: '#0D9488' }}
              />
              <span style={{ fontWeight: '700', fontSize: '0.85rem', color: isWorking ? '#0D9488' : '#94A3B8' }}>
                {isWorking ? 'Working' : 'Day Off'}
              </span>
            </label>
          </div>

          {isWorking && (
            <>
              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '14px' }}>
                <div>
                  <label style={labelStyle}>Shift Start Time</label>
                  <input
                    type="text"
                    value={startTime}
                    onChange={e => setStartTime(e.target.value)}
                    placeholder="e.g. 9:00 AM"
                    style={inputStyle}
                  />
                </div>
                <div>
                  <label style={labelStyle}>Shift End Time</label>
                  <input
                    type="text"
                    value={endTime}
                    onChange={e => setEndTime(e.target.value)}
                    placeholder="e.g. 5:00 PM"
                    style={inputStyle}
                  />
                </div>
              </div>

              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '14px' }}>
                <div>
                  <label style={labelStyle}>Break Start Time</label>
                  <input
                    type="text"
                    value={breakStart}
                    onChange={e => setBreakStart(e.target.value)}
                    placeholder="e.g. 1:00 PM"
                    style={inputStyle}
                  />
                </div>
                <div>
                  <label style={labelStyle}>Break End Time</label>
                  <input
                    type="text"
                    value={breakEnd}
                    onChange={e => setBreakEnd(e.target.value)}
                    placeholder="e.g. 2:00 PM"
                    style={inputStyle}
                  />
                </div>
              </div>
            </>
          )}

          <div style={{ display: 'flex', justifyContent: 'flex-end', gap: '10px', marginTop: '10px' }}>
            <button type="button" onClick={onClose} style={cancelBtnStyle}>Cancel</button>
            <button type="submit" disabled={submitting} style={primaryBtnStyle}>
              {submitting ? 'Saving...' : 'Update Schedule'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}

// ==========================================
// 4. QUICK EDIT FEE MODAL (SNAPSHOT SAFE)
// ==========================================
export function QuickEditFeeModal({ therapist, onClose, onSave }) {
  const [fee, setFee] = useState(therapist.appointmentFee || 1000);
  const [duration, setDuration] = useState(therapist.sessionDuration || 60);
  const [submitting, setSubmitting] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setSubmitting(true);
    await onSave({ sessionFee: Number(fee), sessionDuration: Number(duration) });
    setSubmitting(false);
    onClose();
  };

  return (
    <div style={modalBackdropStyle} onClick={onClose}>
      <div style={modalCardStyle} onClick={e => e.stopPropagation()}>
        <div style={modalHeaderStyle}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
            <span style={{ fontSize: '1.2rem' }}>💵</span>
            <h3 style={{ margin: 0, fontSize: '1.1rem', fontWeight: '800', color: '#0F172A' }}>
              Configure Pricing - {therapist.name}
            </h3>
          </div>
          <button onClick={onClose} style={closeButtonStyle}>✕</button>
        </div>

        <form onSubmit={handleSubmit} style={{ padding: '24px', display: 'flex', flexDirection: 'column', gap: '16px' }}>
          <div>
            <label style={labelStyle}>Standard Session Fee (₹) *</label>
            <input
              type="number"
              required
              min={0}
              step={50}
              value={fee}
              onChange={e => setFee(e.target.value)}
              style={{ ...inputStyle, fontSize: '1.1rem', fontWeight: '800', color: '#0F766E' }}
            />
          </div>

          <div>
            <label style={labelStyle}>Default Session Duration</label>
            <select value={duration} onChange={e => setDuration(e.target.value)} style={inputStyle}>
              <option value={30}>30 minutes</option>
              <option value={45}>45 minutes</option>
              <option value={60}>60 minutes</option>
              <option value={90}>90 minutes</option>
            </select>
          </div>

          <div style={{ background: '#EFF6FF', padding: '12px 14px', borderRadius: '10px', fontSize: '0.8rem', color: '#1E40AF', border: '1px solid #BFDBFE' }}>
            🔒 <strong>Historical Protection:</strong> Changing the fee applies to future bookings only. Existing appointments and payments strictly preserve their locked price.
          </div>

          <div style={{ display: 'flex', justifyContent: 'flex-end', gap: '10px', marginTop: '10px' }}>
            <button type="button" onClick={onClose} style={cancelBtnStyle}>Cancel</button>
            <button id="save-pricing-btn" type="submit" disabled={submitting} style={primaryBtnStyle}>
              {submitting ? 'Updating...' : 'Save New Pricing'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}

// Common Shared Styles
const modalBackdropStyle = {
  position: 'fixed',
  inset: 0,
  background: 'rgba(15, 23, 42, 0.5)',
  backdropFilter: 'blur(3px)',
  zIndex: 1100,
  display: 'flex',
  alignItems: 'center',
  justifyContent: 'center',
  padding: '16px'
};

const modalCardStyle = {
  background: '#FFFFFF',
  borderRadius: '16px',
  width: '100%',
  maxWidth: '480px',
  boxShadow: '0 20px 25px -5px rgba(0, 0, 0, 0.1), 0 10px 10px -5px rgba(0, 0, 0, 0.04)',
  overflow: 'hidden',
  animation: 'fadeInScale 0.2s ease-out'
};

const modalHeaderStyle = {
  padding: '18px 24px',
  borderBottom: '1px solid #E2E8F0',
  display: 'flex',
  alignItems: 'center',
  justifyContent: 'space-between',
  background: '#F8FAFC'
};

const closeButtonStyle = {
  background: 'none',
  border: 'none',
  fontSize: '1.2rem',
  color: '#64748B',
  cursor: 'pointer',
  padding: '4px'
};

const labelStyle = {
  display: 'block',
  fontSize: '0.78rem',
  fontWeight: '700',
  color: '#475569',
  marginBottom: '6px'
};

const inputStyle = {
  width: '100%',
  padding: '10px 14px',
  borderRadius: '8px',
  border: '1px solid #CBD5E1',
  fontSize: '0.88rem',
  color: '#0F172A',
  background: '#FFFFFF',
  boxSizing: 'border-box'
};

const cancelBtnStyle = {
  padding: '10px 18px',
  borderRadius: '8px',
  border: '1px solid #CBD5E1',
  background: '#FFFFFF',
  color: '#475569',
  fontWeight: '600',
  fontSize: '0.85rem',
  cursor: 'pointer'
};

const primaryBtnStyle = {
  padding: '10px 20px',
  borderRadius: '8px',
  border: 'none',
  background: '#0D9488',
  color: '#FFFFFF',
  fontWeight: '700',
  fontSize: '0.85rem',
  cursor: 'pointer'
};
