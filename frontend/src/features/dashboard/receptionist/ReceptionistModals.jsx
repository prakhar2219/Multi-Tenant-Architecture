import React, { useState, useEffect } from 'react';
import { useAppContext } from '../../../context/AppContext';
import { formatTime12h, formatDateLabel } from './receptionistHelpers';

// 1. PAYMENT MODAL (Matching Point 8: Cash & Online, Amount, Record Payment)
export function CashPaymentModal({
  appointment,
  isOpen,
  onClose,
  onConfirm
}) {
  const [amount, setAmount] = useState(() => appointment?.fee || appointment?.appointmentFee || 1000);
  const [method, setMethod] = useState('cash'); // 'cash' or 'online'
  const [notes, setNotes] = useState('');
  const [loading, setLoading] = useState(false);

  if (!isOpen || !appointment) return null;

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    try {
      await onConfirm(appointment._id, Number(amount), notes, method);
      onClose();
    } catch (err) {
      alert(err.message || 'Payment collection failed');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="r-modal-backdrop" onClick={onClose}>
      <div className="r-modal-card" onClick={(e) => e.stopPropagation()} style={{ maxWidth: '440px' }}>
        <div className="r-modal-header">
          <h3>Payment</h3>
          <button className="r-modal-close-btn" onClick={onClose}>✕</button>
        </div>

        <form onSubmit={handleSubmit}>
          <div className="r-modal-body">
            {/* Patient & Appointment Info */}
            <div style={{ background: '#F8FAFC', padding: '14px 16px', borderRadius: '10px', marginBottom: '16px', border: '1px solid #E2E8F0' }}>
              <div style={{ marginBottom: '6px' }}>
                <span style={{ fontSize: '0.8rem', color: '#64748B', display: 'inline-block', width: '90px' }}>Patient:</span>
                <strong style={{ color: '#0F172A', fontSize: '0.92rem' }}>{appointment.patient?.name || 'Patient'}</strong>
              </div>
              <div>
                <span style={{ fontSize: '0.8rem', color: '#64748B', display: 'inline-block', width: '90px' }}>Appointment:</span>
                <strong style={{ color: '#0D9488', fontSize: '0.9rem' }}>{appointment.service || 'Initial Consultation'}</strong>
              </div>
            </div>

            {/* Amount */}
            <div className="r-form-group">
              <label className="r-form-label">Amount (₹) *</label>
              <input
                type="number"
                className="r-form-input"
                value={amount}
                onChange={(e) => setAmount(e.target.value)}
                required
                min="0"
                style={{ fontSize: '1.05rem', fontWeight: '700' }}
              />
            </div>

            {/* Payment Method Radio Selection */}
            <div className="r-form-group" style={{ marginBottom: '18px' }}>
              <label className="r-form-label">Payment Method *</label>
              <div style={{ display: 'flex', flexDirection: 'column', gap: '8px', marginTop: '6px' }}>
                <label style={{ display: 'flex', alignItems: 'center', gap: '10px', padding: '8px 12px', borderRadius: '8px', border: `1px solid ${method === 'cash' ? '#0F766E' : '#E2E8F0'}`, background: method === 'cash' ? '#F0FDFA' : '#FFFFFF', cursor: 'pointer' }}>
                  <input
                    type="radio"
                    name="payMethod"
                    value="cash"
                    checked={method === 'cash'}
                    onChange={() => setMethod('cash')}
                    style={{ accentColor: '#0F766E' }}
                  />
                  <span style={{ fontSize: '0.88rem', fontWeight: method === 'cash' ? '700' : '500', color: '#0F172A' }}>
                    💵 Cash
                  </span>
                </label>

                <label style={{ display: 'flex', alignItems: 'center', gap: '10px', padding: '8px 12px', borderRadius: '8px', border: `1px solid ${method === 'online' ? '#0F766E' : '#E2E8F0'}`, background: method === 'online' ? '#F0FDFA' : '#FFFFFF', cursor: 'pointer' }}>
                  <input
                    type="radio"
                    name="payMethod"
                    value="online"
                    checked={method === 'online'}
                    onChange={() => setMethod('online')}
                    style={{ accentColor: '#0F766E' }}
                  />
                  <span style={{ fontSize: '0.88rem', fontWeight: method === 'online' ? '700' : '500', color: '#0F172A' }}>
                    📱 Online (UPI / Card)
                  </span>
                </label>
              </div>
            </div>

            {/* Optional Notes */}
            <div className="r-form-group" style={{ marginBottom: '6px' }}>
              <label className="r-form-label">Receipt Notes (Optional)</label>
              <input
                type="text"
                className="r-form-input"
                value={notes}
                onChange={(e) => setNotes(e.target.value)}
                placeholder="e.g. Received at reception counter"
              />
            </div>
          </div>

          <div className="r-modal-footer">
            <button type="button" className="r-btn r-btn-outline" onClick={onClose}>
              Cancel
            </button>
            <button type="submit" className="r-btn r-btn-primary" disabled={loading} style={{ background: '#0F766E', borderColor: '#0F766E' }}>
              {loading ? 'Recording...' : 'Record Payment'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}

// Export alias for clarity
export const PaymentModal = CashPaymentModal;

// 2. RESCHEDULE MODAL
export function RescheduleModal({
  targetItem,
  isOpen,
  onClose,
  onConfirm
}) {
  const [newDate, setNewDate] = useState(() => {
    if (!targetItem) return '2026-08-27';
    const d = new Date(targetItem.requestedDate || targetItem.date || '2026-08-27');
    return d.toISOString().split('T')[0];
  });
  const [newTime, setNewTime] = useState('11:00 AM');
  const [reason, setReason] = useState('Patient schedule adjustment request');
  const [loading, setLoading] = useState(false);

  if (!isOpen || !targetItem) return null;

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    try {
      await onConfirm(targetItem._id, newDate, newTime, reason);
      onClose();
    } catch (err) {
      alert(err.message || 'Reschedule failed');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="r-modal-backdrop" onClick={onClose}>
      <div className="r-modal-card" onClick={(e) => e.stopPropagation()}>
        <div className="r-modal-header">
          <h3>🔄 Reschedule Appointment</h3>
          <button className="r-modal-close-btn" onClick={onClose}>✕</button>
        </div>

        <form onSubmit={handleSubmit}>
          <div className="r-modal-body">
            <div style={{ background: '#EFF6FF', padding: '12px 14px', borderRadius: '10px', marginBottom: '16px', border: '1px solid #BFDBFE' }}>
              <div style={{ fontWeight: '700', color: '#1E40AF', fontSize: '0.9rem' }}>
                {targetItem.patient?.name || 'Patient'}
              </div>
              <div style={{ fontSize: '0.8rem', color: '#334155', marginTop: '2px' }}>
                Current: {formatDateLabel(targetItem.requestedDate || targetItem.date)} at {formatTime12h(targetItem.startTime || '10:00 AM')}
              </div>
            </div>

            <div className="r-form-group">
              <label className="r-form-label">New Appointment Date *</label>
              <input
                type="date"
                className="r-form-input"
                value={newDate}
                onChange={(e) => setNewDate(e.target.value)}
                required
              />
            </div>

            <div className="r-form-group">
              <label className="r-form-label">Select New Time Slot *</label>
              <select
                className="r-form-input"
                value={newTime}
                onChange={(e) => setNewTime(e.target.value)}
                required
              >
                <option value="09:00 AM">09:00 AM - 09:45 AM</option>
                <option value="10:00 AM">10:00 AM - 10:45 AM</option>
                <option value="11:00 AM">11:00 AM - 11:45 AM</option>
                <option value="12:00 PM">12:00 PM - 12:45 PM</option>
                <option value="02:00 PM">02:00 PM - 02:45 PM</option>
                <option value="03:00 PM">03:00 PM - 03:45 PM</option>
                <option value="04:00 PM">04:00 PM - 04:45 PM</option>
                <option value="05:00 PM">05:00 PM - 05:45 PM</option>
              </select>
            </div>

            <div className="r-form-group">
              <label className="r-form-label">Reason for Reschedule</label>
              <input
                type="text"
                className="r-form-input"
                value={reason}
                onChange={(e) => setReason(e.target.value)}
              />
            </div>
          </div>

          <div className="r-modal-footer">
            <button type="button" className="r-btn r-btn-outline" onClick={onClose}>
              Cancel
            </button>
            <button type="submit" className="r-btn r-btn-primary" disabled={loading} style={{ background: '#2563EB', borderColor: '#2563EB' }}>
              {loading ? 'Rescheduling...' : '✓ Confirm New Slot'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}

// 3. REJECT REQUEST MODAL
export function RejectRequestModal({
  request,
  isOpen,
  onClose,
  onConfirm
}) {
  const [reason, setReason] = useState('Doctor unavailable at the requested time slot');
  const [suggestedDates, setSuggestedDates] = useState('2026-08-27, 2026-08-28');
  const [loading, setLoading] = useState(false);

  if (!isOpen || !request) return null;

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    try {
      await onConfirm(request._id, reason, suggestedDates);
      onClose();
    } catch (err) {
      alert(err.message || 'Rejection failed');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="r-modal-backdrop" onClick={onClose}>
      <div className="r-modal-card" onClick={(e) => e.stopPropagation()}>
        <div className="r-modal-header">
          <h3 style={{ color: '#E11D48' }}>✕ Decline Appointment Request</h3>
          <button className="r-modal-close-btn" onClick={onClose}>✕</button>
        </div>

        <form onSubmit={handleSubmit}>
          <div className="r-modal-body">
            <div style={{ background: '#FFF1F2', padding: '12px 14px', borderRadius: '10px', marginBottom: '16px', border: '1px solid #FECDD3' }}>
              <div style={{ fontWeight: '700', color: '#9F1239', fontSize: '0.9rem' }}>
                Patient: {request.patient?.name || 'Patient'}
              </div>
              <div style={{ fontSize: '0.8rem', color: '#475569', marginTop: '2px' }}>
                Requested: {formatDateLabel(request.requestedDate || request.date)} at {request.startTime || '10:00 AM'}
              </div>
            </div>

            <div className="r-form-group">
              <label className="r-form-label">Decline Reason *</label>
              <textarea
                className="r-form-input"
                rows="3"
                value={reason}
                onChange={(e) => setReason(e.target.value)}
                required
                placeholder="Explain why the requested slot cannot be confirmed..."
              />
            </div>

            <div className="r-form-group">
              <label className="r-form-label">Suggest Alternative Dates (comma-separated)</label>
              <input
                type="text"
                className="r-form-input"
                value={suggestedDates}
                onChange={(e) => setSuggestedDates(e.target.value)}
                placeholder="2026-08-27, 2026-08-28"
              />
              <span style={{ fontSize: '0.75rem', color: '#64748B', display: 'block', marginTop: '4px' }}>
                The patient will receive a push notification with these alternative options.
              </span>
            </div>
          </div>

          <div className="r-modal-footer">
            <button type="button" className="r-btn r-btn-outline" onClick={onClose}>
              Cancel
            </button>
            <button type="submit" className="r-btn r-btn-primary" disabled={loading} style={{ background: '#E11D48', borderColor: '#E11D48' }}>
              {loading ? 'Declining...' : 'Send Decline Notification'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}

// 4. BOOK NEW APPOINTMENT MODAL (WALK-IN / PHONE-IN)
export function BookAppointmentModal({
  isOpen,
  onClose,
  patients = [],
  staff = [],
  branches = [],
  onConfirm
}) {
  const { apiFetch } = useAppContext();
  const [activeServices, setActiveServices] = useState([]);
  const [patientId, setPatientId] = useState('');
  const [therapistId, setTherapistId] = useState('');
  const [service, setService] = useState('Physiotherapy Session');
  const [duration, setDuration] = useState(60);
  const [date, setDate] = useState('2026-08-26');
  const [startTime, setStartTime] = useState('10:00 AM');
  const [fee, setFee] = useState(1000);
  const [notes, setNotes] = useState('');
  const [loading, setLoading] = useState(false);
  const [serviceTherapistMap, setServiceTherapistMap] = useState({});

  useEffect(() => {
    if (isOpen && apiFetch) {
      apiFetch('/services?status=Active')
        .then(res => {
          if (res?.success && Array.isArray(res.data) && res.data.length > 0) {
            setActiveServices(res.data);
            const firstS = res.data[0];
            setService(firstS.name);
            setFee(firstS.basePrice || 1000);
            setDuration(firstS.duration || 60);

            // Fetch therapist assignments for first service
            apiFetch(`/services/${firstS._id}/therapists`).then(tRes => {
              if (tRes?.success && tRes.data?.assigned) {
                const map = {};
                tRes.data.assigned.forEach(item => {
                  if (item.therapist?._id) {
                    map[item.therapist._id] = item.useDefaultFee ? firstS.basePrice : item.customFee;
                  }
                });
                setServiceTherapistMap(map);
              }
            }).catch(() => {});
          }
        })
        .catch(() => {});
    }
  }, [isOpen]);

  const therapists = staff.filter(s => s.role === 'THERAPIST');

  const handleServiceChange = async (e) => {
    const sName = e.target.value;
    setService(sName);
    const foundS = activeServices.find(s => s.name === sName);
    if (foundS) {
      setDuration(foundS.duration || 60);
      try {
        const tRes = await apiFetch(`/services/${foundS._id}/therapists`);
        if (tRes?.success && tRes.data?.assigned) {
          const map = {};
          tRes.data.assigned.forEach(item => {
            if (item.therapist?._id) {
              map[item.therapist._id] = item.useDefaultFee ? foundS.basePrice : item.customFee;
            }
          });
          setServiceTherapistMap(map);

          if (therapistId && map[therapistId]) {
            setFee(map[therapistId]);
          } else {
            setFee(foundS.basePrice || 1000);
          }
        } else {
          setFee(foundS.basePrice || 1000);
        }
      } catch (err) {
        setFee(foundS.basePrice || 1000);
      }
    }
  };

  const handleTherapistChange = (e) => {
    const tId = e.target.value;
    setTherapistId(tId);
    if (serviceTherapistMap[tId] !== undefined) {
      setFee(serviceTherapistMap[tId]);
    } else {
      const th = therapists.find(t => t._id === tId);
      if (th?.appointmentFee) setFee(th.appointmentFee);
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!patientId || !therapistId || !date) {
      alert('Please fill all required fields');
      return;
    }
    setLoading(true);
    try {
      await onConfirm({
        patientId,
        therapistId,
        service,
        duration: Number(duration || 60),
        date,
        startTime,
        fee: Number(fee),
        notes
      });
      onClose();
    } catch (err) {
      alert(err.message || 'Booking failed');
    } finally {
      setLoading(false);
    }
  };

  if (!isOpen) return null;

  return (
    <div className="r-modal-backdrop" onClick={onClose}>
      <div className="r-modal-card" onClick={(e) => e.stopPropagation()} style={{ maxWidth: '520px' }}>
        <div className="r-modal-header">
          <h3>➕ Book New Appointment</h3>
          <button className="r-modal-close-btn" onClick={onClose}>✕</button>
        </div>

        <form onSubmit={handleSubmit}>
          <div className="r-modal-body">
            {/* Patient select */}
            <div className="r-form-group">
              <label className="r-form-label">Patient *</label>
              <select
                className="r-form-input"
                value={patientId}
                onChange={(e) => setPatientId(e.target.value)}
                required
              >
                <option value="">-- Choose Patient --</option>
                {patients.map(p => (
                  <option key={p._id} value={p._id}>
                    {p.name} ({p.phone || p.email})
                  </option>
                ))}
              </select>
            </div>

            {/* Service & Duration row */}
            <div style={{ display: 'grid', gridTemplateColumns: '2fr 1fr', gap: '12px' }}>
              <div className="r-form-group">
                <label className="r-form-label">Service / Treatment *</label>
                <select
                  className="r-form-input"
                  value={service}
                  onChange={handleServiceChange}
                >
                  {activeServices.length > 0 ? (
                    activeServices.map(s => (
                      <option key={s._id} value={s.name}>
                        {s.name} ({s.duration} min - ₹{s.basePrice})
                      </option>
                    ))
                  ) : (
                    <>
                      <option value="Physiotherapy Session">Physiotherapy Session</option>
                      <option value="Initial Consultation">Initial Consultation</option>
                      <option value="Post-Surgical Rehab">Post-Surgical Rehab</option>
                      <option value="Sports Injury Rehab">Sports Injury Rehab</option>
                    </>
                  )}
                </select>
              </div>

              <div className="r-form-group">
                <label className="r-form-label">Duration (min)</label>
                <input
                  type="number"
                  className="r-form-input"
                  value={duration}
                  readOnly
                  style={{ background: '#F8FAFC' }}
                />
              </div>
            </div>

            {/* Therapist & Fee row */}
            <div style={{ display: 'grid', gridTemplateColumns: '2fr 1fr', gap: '12px' }}>
              <div className="r-form-group">
                <label className="r-form-label">Doctor / Therapist *</label>
                <select
                  className="r-form-input"
                  value={therapistId}
                  onChange={handleTherapistChange}
                  required
                >
                  <option value="">-- Choose Doctor --</option>
                  {therapists.map(t => {
                    const therapistFee = serviceTherapistMap[t._id] !== undefined
                      ? serviceTherapistMap[t._id]
                      : (t.appointmentFee || 1000);
                    return (
                      <option key={t._id} value={t._id}>
                        {t.name} (Fee: ₹{therapistFee})
                      </option>
                    );
                  })}
                </select>
              </div>

              <div className="r-form-group">
                <label className="r-form-label">Fee (₹)</label>
                <input
                  type="number"
                  className="r-form-input"
                  value={fee}
                  onChange={(e) => setFee(e.target.value)}
                />
              </div>
            </div>

            {/* Date & Time row */}
            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '12px' }}>
              <div className="r-form-group">
                <label className="r-form-label">Date *</label>
                <input
                  type="date"
                  className="r-form-input"
                  value={date}
                  onChange={(e) => setDate(e.target.value)}
                  required
                />
              </div>

              <div className="r-form-group">
                <label className="r-form-label">Time Slot *</label>
                <select
                  className="r-form-input"
                  value={startTime}
                  onChange={(e) => setStartTime(e.target.value)}
                  required
                >
                  <option value="09:00 AM">09:00 AM</option>
                  <option value="10:00 AM">10:00 AM</option>
                  <option value="11:00 AM">11:00 AM</option>
                  <option value="12:00 PM">12:00 PM</option>
                  <option value="02:00 PM">02:00 PM</option>
                  <option value="03:00 PM">03:00 PM</option>
                  <option value="04:00 PM">04:00 PM</option>
                  <option value="05:00 PM">05:00 PM</option>
                </select>
              </div>
            </div>

            {/* Notes */}
            <div className="r-form-group">
              <label className="r-form-label">Notes / Clinical Reason</label>
              <input
                type="text"
                className="r-form-input"
                value={notes}
                onChange={(e) => setNotes(e.target.value)}
                placeholder="e.g. Walk-in patient with shoulder stiffness"
              />
            </div>
          </div>

          <div className="r-modal-footer">
            <button type="button" className="r-btn r-btn-outline" onClick={onClose}>
              Cancel
            </button>
            <button type="submit" className="r-btn r-btn-primary" disabled={loading}>
              {loading ? 'Creating Booking...' : '✓ Confirm & Schedule'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}

// 5. APPOINTMENT DETAILS MODAL
export function AppointmentDetailsModal({
  appointment,
  isOpen,
  onClose,
  onCheckIn,
  onOpenPaymentModal,
  onOpenReschedule
}) {
  if (!isOpen || !appointment) return null;

  const isPaid = appointment.paymentStatus === 'Paid';
  const isConfirmed = appointment.status === 'Confirmed';

  return (
    <div className="r-modal-backdrop" onClick={onClose}>
      <div className="r-modal-card" onClick={(e) => e.stopPropagation()}>
        <div className="r-modal-header">
          <h3>📋 Appointment Details</h3>
          <button className="r-modal-close-btn" onClick={onClose}>✕</button>
        </div>

        <div className="r-modal-body">
          <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '16px' }}>
            <div>
              <h4 style={{ margin: 0, fontSize: '1.1rem', color: '#0F172A', fontWeight: '800' }}>
                {appointment.patient?.name || 'Patient'}
              </h4>
              <p style={{ margin: '2px 0 0 0', fontSize: '0.82rem', color: '#64748B' }}>
                {appointment.patient?.phone || '+91 98765 43210'} • {appointment.patient?.email}
              </p>
            </div>
            <span className="r-badge r-badge-service" style={{ fontSize: '0.85rem' }}>
              {appointment.status}
            </span>
          </div>

          <div className="r-req-details-block">
            <div className="r-req-detail-row">
              <span className="r-req-label">Doctor</span>
              <span className="r-req-value">{appointment.therapist?.name || 'Dr. Sarah Jenkins'}</span>
            </div>
            <div className="r-req-detail-row">
              <span className="r-req-label">Service</span>
              <span className="r-req-value">{appointment.service || 'Physical Therapy'}</span>
            </div>
            <div className="r-req-detail-row">
              <span className="r-req-label">Date & Time</span>
              <span className="r-req-value">
                {formatDateLabel(appointment.date)} at {formatTime12h(appointment.startTime || '10:00 AM')}
              </span>
            </div>
            <div className="r-req-detail-row">
              <span className="r-req-label">Payment</span>
              <span className="r-req-value" style={{ color: isPaid ? '#059669' : '#E11D48', fontWeight: '700' }}>
                {isPaid ? `✓ Paid ₹${appointment.fee || 1000} (${appointment.paymentMethod || 'Cash'})` : `Unpaid ₹${appointment.fee || 1000}`}
              </span>
            </div>
            {appointment.notes && (
              <div style={{ marginTop: '10px', fontSize: '0.82rem', color: '#334155' }}>
                <strong>Clinical Notes:</strong> {appointment.notes}
              </div>
            )}
          </div>
        </div>

        <div className="r-modal-footer">
          {!isPaid && (
            <button 
              className="r-btn r-btn-cash"
              onClick={() => {
                onClose();
                onOpenPaymentModal(appointment);
              }}
            >
              💵 Collect Cash
            </button>
          )}

          {isConfirmed && (
            <button 
              className="r-btn r-btn-checkin"
              onClick={() => {
                onClose();
                onCheckIn(appointment);
              }}
            >
              ✓ Check In
            </button>
          )}

          <button 
            className="r-btn r-btn-outline"
            onClick={() => {
              onClose();
              onOpenReschedule(appointment);
            }}
          >
            🔄 Reschedule
          </button>

          <button className="r-btn r-btn-outline" onClick={onClose}>
            Close
          </button>
        </div>
      </div>
    </div>
  );
}
