import React, { useState } from 'react';
import { useAppContext } from '../../context/AppContext';
import ReceptionistAppointmentsHub from './receptionist/ReceptionistAppointmentsHub';
import ReceptionistProfileView from './receptionist/ReceptionistProfileView';
import ReceptionistPatientsView from './receptionist/ReceptionistPatientsView';
import ReceptionistOverviewView from './receptionist/ReceptionistOverviewView';
import ReceptionistTherapistsView from './receptionist/ReceptionistTherapistsView';
import ReceptionistPaymentsView from './receptionist/ReceptionistPaymentsView';
import ReceptionistFollowUpsView from './receptionist/ReceptionistFollowUpsView';

export default function ReceptionistDashboard() {
  const {
    currentView, setCurrentView,
    appointments, patients, staff, branches,
    user, apiFetch,
    handleUpdateProfile
  } = useAppContext();

  // 1. Overview / Dashboard View (Pixel-perfect matching receptionist_dashboard.png)
  if (currentView === 'dashboard' || currentView === 'receptionist-overview') {
    return <ReceptionistOverviewView onNavigateView={setCurrentView} />;
  }

  // 2. Appointments Views (Requests, Schedule Grid, Today, Day, Week, Month)
  if (['appointments', 'schedule', 'today', 'requests', 'day', 'week', 'month'].includes(currentView)) {
    return (
      <ReceptionistAppointmentsHub
        initialView={currentView === 'appointments' ? 'requests' : currentView}
        onNavigateView={setCurrentView}
      />
    );
  }

  // 3. Therapists Views (All, Availability, Hours, Services)
  if (currentView === 'therapists' || currentView.startsWith('therapists-')) {
    const sub = currentView === 'therapists' ? 'all' : currentView.replace('therapists-', '');
    return <ReceptionistTherapistsView initialSubView={sub} />;
  }

  // 4. Payments Views (All Payments, Create Payment, Refunds)
  if (currentView === 'payments' || currentView.startsWith('payments-')) {
    const sub = currentView === 'payments' ? 'all' : currentView.replace('payments-', '');
    return <ReceptionistPaymentsView initialSubView={sub} />;
  }

  // 5. Follow-ups View
  if (currentView === 'follow-ups' || currentView === 'followups') {
    return <ReceptionistFollowUpsView />;
  }

  // 6. Profile View
  if (currentView === 'profile') {
    return (
      <ReceptionistProfileView
        user={user}
        handleUpdateProfile={handleUpdateProfile}
        setCurrentView={setCurrentView}
        branches={branches}
      />
    );
  }

  // 7. Patients View & Add Patient View
  if (currentView === 'patients' || currentView === 'add-patient') {
    return <ReceptionistPatientsView />;
  }

  return (
    <div style={{ maxWidth: '1440px', margin: '0 auto', color: '#0F172A' }}>

      {/* VIEW: REQUESTS (Appointments -> Requests) */}
      {currentView === 'requests' && (
        <div>
          <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '24px' }}>
            <div>
              <h1 style={{ fontSize: '1.85rem', fontWeight: '800', margin: '0 0 4px 0' }}>Appointment Requests</h1>
              <p style={{ margin: 0, color: '#64748B' }}>
                Review and process patient booking requests from the mobile app.
              </p>
            </div>
            <button className="btn btn-outline" onClick={() => setCurrentView('schedule')}>
              ← Back to Schedule
            </button>
          </div>

          <div style={{ display: 'grid', gridTemplateColumns: selectedRequest ? '3fr 2fr' : '1fr', gap: '24px' }}>
            <div className="glass-panel" style={{ padding: '24px', background: '#FFFFFF' }}>
              <h3 style={{ marginBottom: '16px', fontSize: '1.1rem', fontWeight: '700' }}>
                Pending Requests ({appointmentRequests.filter(r => r.status === 'Pending').length})
              </h3>
              {appointmentRequests.filter(r => r.status === 'Pending').length === 0 ? (
                <div style={{ textAlign: 'center', padding: '40px 20px', color: '#64748B' }}>
                  <p>✓ All appointment requests have been reviewed and processed.</p>
                </div>
              ) : (
                <div className="table-container">
                  <table className="custom-table">
                    <thead>
                      <tr>
                        <th>Patient</th>
                        <th>Requested Therapist</th>
                        <th>Preferred Date & Time</th>
                        <th>Status</th>
                        <th>Actions</th>
                      </tr>
                    </thead>
                    <tbody>
                      {appointmentRequests.filter(r => r.status === 'Pending').map(r => (
                        <tr key={r._id}>
                          <td style={{ fontWeight: '700' }}>
                            <div>{r.patient ? r.patient.name : 'N/A'}</div>
                            <div style={{ fontSize: '0.78rem', color: '#64748B', fontWeight: '500' }}>{r.patient?.phone}</div>
                          </td>
                          <td>
                            <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                              <img
                                src={r.therapist?.profilePic || 'https://images.unsplash.com/photo-1594824813501-483017f8b9e6?auto=format&fit=crop&q=80&w=120'}
                                alt="Therapist"
                                style={{ width: '26px', height: '26px', borderRadius: '50%', objectFit: 'cover' }}
                              />
                              <span>{r.therapist ? r.therapist.name : 'N/A'}</span>
                            </div>
                          </td>
                          <td>
                            <strong>{new Date(r.requestedDate).toLocaleDateString()}</strong> at {r.startTime || '10:00 AM'}
                          </td>
                          <td>
                            <span className="badge badge-warning" style={{ background: '#FEF3C7', color: '#D97706', border: '1px solid #FDE68A' }}>
                              Pending Review
                            </span>
                          </td>
                          <td>
                            <div style={{ display: 'flex', gap: '8px' }}>
                              <button
                                className="btn btn-primary"
                                onClick={() => handleApproveRequest(r._id)}
                                style={{ padding: '6px 12px', fontSize: '0.78rem', background: '#0F766E' }}
                              >
                                ✓ Approve
                              </button>
                              <button
                                className="btn btn-outline"
                                onClick={() => handleSelectRequest(r)}
                                style={{ padding: '6px 12px', fontSize: '0.78rem' }}
                              >
                                Review / Reschedule
                              </button>
                            </div>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              )}
            </div>

            {/* PROCESS REQUEST DETAIL / RESCHEDULE / REJECT PANEL */}
            {selectedRequest && (
              <div className="glass-panel" style={{ padding: '24px', background: '#FFFFFF', border: '2px solid #0D9488' }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '16px' }}>
                  <h3 style={{ margin: 0, fontSize: '1.05rem', fontWeight: '800' }}>Review Request</h3>
                  <button className="btn btn-outline" style={{ padding: '4px 8px', fontSize: '0.75rem' }} onClick={() => setSelectedRequest(null)}>
                    ✕ Close
                  </button>
                </div>

                <div style={{ fontSize: '0.88rem', marginBottom: '20px', padding: '14px', background: '#F8FAFC', borderRadius: '10px' }}>
                  <p style={{ margin: '0 0 6px 0' }}><strong>Patient:</strong> {selectedRequest.patient?.name} ({selectedRequest.patient?.phone})</p>
                  <p style={{ margin: '0 0 6px 0' }}><strong>Therapist:</strong> {selectedRequest.therapist?.name} (Fee: ₹{selectedRequest.therapist?.appointmentFee || 1000})</p>
                  <p style={{ margin: '0 0 6px 0' }}><strong>Requested Time:</strong> {new Date(selectedRequest.requestedDate).toLocaleDateString()} at {selectedRequest.startTime || '10:00 AM'}</p>
                  {selectedRequest.patient?.injuryNotes && (
                    <p style={{ margin: 0 }}><strong>Notes:</strong> {selectedRequest.patient.injuryNotes}</p>
                  )}
                </div>

                {/* OPTION A: APPROVE */}
                <div style={{ marginBottom: '20px', padding: '16px', background: '#F0FDF4', borderRadius: '12px', border: '1px solid #BBF7D0' }}>
                  <h4 style={{ margin: '0 0 8px 0', color: '#166534', fontSize: '0.95rem' }}>Option A: Approve & Confirm</h4>
                  <p style={{ fontSize: '0.82rem', color: '#334155', marginBottom: '12px' }}>
                    Confirm the requested slot for the patient. A notification will be sent automatically.
                  </p>
                  <button 
                    type="button" 
                    className="btn btn-primary" 
                    onClick={() => handleApproveRequest(selectedRequest._id)}
                    style={{ width: '100%', background: '#16A34A', borderColor: '#16A34A', color: '#fff', fontWeight: '700' }}
                  >
                    ✓ Approve Slot
                  </button>
                </div>

                {/* OPTION B: RESCHEDULE */}
                <div style={{ marginBottom: '20px', padding: '16px', background: '#EFF6FF', borderRadius: '12px', border: '1px solid #BFDBFE' }}>
                  <h4 style={{ margin: '0 0 8px 0', color: '#1E40AF', fontSize: '0.95rem' }}>Option B: Reschedule Alternative Slot</h4>
                  <form onSubmit={handleScheduleRequest}>
                    <div style={{ marginBottom: '10px' }}>
                      <label style={{ display: 'block', fontSize: '0.78rem', fontWeight: '700', marginBottom: '4px', color: '#334155' }}>
                        Select Time Slot for {new Date(selectedRequest.requestedDate).toLocaleDateString()}
                      </label>
                      <select 
                        className="form-select"
                        value={selectedSlotTime}
                        onChange={(e) => setSelectedSlotTime(e.target.value)}
                        required
                        style={{ width: '100%' }}
                      >
                        <option value="">-- Choose Time Slot --</option>
                        {selectedRequestSlots && selectedRequestSlots.length > 0 ? (
                          selectedRequestSlots.map((s, idx) => (
                            <option key={idx} value={s.start} disabled={!s.available}>
                              {s.time} {!s.available ? '(Booked)' : ''}
                            </option>
                          ))
                        ) : (
                          <>
                            <option value="10:00 AM">10:00 AM</option>
                            <option value="11:30 AM">11:30 AM</option>
                            <option value="02:00 PM">02:00 PM</option>
                            <option value="03:30 PM">03:30 PM</option>
                          </>
                        )}
                      </select>
                    </div>
                    <button type="submit" className="btn btn-primary" style={{ width: '100%', background: '#2563EB', borderColor: '#2563EB' }}>
                      Confirm & Reschedule
                    </button>
                  </form>
                </div>

                {/* OPTION C: REJECT */}
                <div style={{ padding: '16px', background: '#FFF1F2', borderRadius: '12px', border: '1px solid #FECDD3' }}>
                  <h4 style={{ margin: '0 0 8px 0', color: '#9F1239', fontSize: '0.95rem' }}>Option C: Reject Request</h4>
                  <form onSubmit={handleRejectRequest}>
                    <div style={{ marginBottom: '8px' }}>
                      <label style={{ display: 'block', fontSize: '0.78rem', fontWeight: '700', marginBottom: '4px', color: '#334155' }}>
                        Reason for Unavailability
                      </label>
                      <input 
                        type="text"
                        className="form-input"
                        value={rejectionReasonText}
                        onChange={(e) => setRejectionReasonText(e.target.value)}
                        placeholder="Therapist schedule is full"
                        required
                        style={{ width: '100%' }}
                      />
                    </div>
                    <div style={{ marginBottom: '10px' }}>
                      <label style={{ display: 'block', fontSize: '0.78rem', fontWeight: '700', marginBottom: '4px', color: '#334155' }}>
                        Suggested Alternative Dates (comma separated)
                      </label>
                      <input 
                        type="text"
                        className="form-input"
                        value={rejectionSuggestions}
                        onChange={(e) => setRejectionSuggestions(e.target.value)}
                        placeholder="e.g. 2026-08-26, 2026-08-27"
                        style={{ width: '100%' }}
                      />
                    </div>
                    <button type="submit" className="btn btn-outline" style={{ width: '100%', borderColor: '#EF4444', color: '#EF4444' }}>
                      Send Decline Notification
                    </button>
                  </form>
                </div>
              </div>
            )}
          </div>
        </div>
      )}


      {/* VIEW: THERAPISTS */}
      {currentView === 'therapists' && (
        <div>
          <div style={{ marginBottom: '24px' }}>
            <h1 style={{ fontSize: '1.85rem', fontWeight: '800', margin: '0 0 4px 0' }}>Clinic Therapists</h1>
            <p style={{ margin: 0, color: '#64748B' }}>Physiotherapists, chiropractors, and specialists roster.</p>
          </div>

          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(280px, 1fr))', gap: '20px' }}>
            {staff.filter(s => s.role === 'THERAPIST' || s.role === 'Therapist').map(t => (
              <div key={t._id} className="glass-panel" style={{ padding: '24px', background: '#FFFFFF', display: 'flex', flexDirection: 'column', alignItems: 'center', textAlign: 'center' }}>
                <img
                  src={t.profilePic || 'https://images.unsplash.com/photo-1594824813501-483017f8b9e6?auto=format&fit=crop&q=80&w=150'}
                  alt={t.name}
                  style={{ width: '70px', height: '70px', borderRadius: '50%', objectFit: 'cover', marginBottom: '14px', border: '3px solid #E2E8F0' }}
                />
                <h3 style={{ margin: '0 0 4px 0', fontSize: '1.1rem', fontWeight: '800' }}>{t.name}</h3>
                <span style={{ color: '#0D9488', fontWeight: '700', fontSize: '0.85rem', marginBottom: '12px' }}>
                  Standard Fee: ₹{t.appointmentFee || 1000}
                </span>
                <p style={{ margin: 0, fontSize: '0.82rem', color: '#64748B' }}>{t.email}</p>
                <div style={{ marginTop: '16px', width: '100%', borderTop: '1px solid #F1F5F9', paddingTop: '12px', display: 'flex', justifyContent: 'space-around' }}>
                  <span style={{ fontSize: '0.8rem', color: '#334155' }}>
                    <strong>{appointments.filter(a => (a.therapist?._id || a.therapist) === t._id).length}</strong> Bookings
                  </span>
                  <span style={{ fontSize: '0.8rem', color: '#16A34A', fontWeight: '600' }}>
                    ● Available
                  </span>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* VIEW: PAYMENTS / BILLING */}
      {currentView === 'payments' && (
        <div>
          <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '24px' }}>
            <div>
              <h1 style={{ fontSize: '1.85rem', fontWeight: '800', margin: '0 0 4px 0' }}>Billing & Payments</h1>
              <p style={{ margin: 0, color: '#64748B' }}>Invoice records, cash receipts, and transactions.</p>
            </div>
          </div>

          <div className="glass-panel" style={{ padding: '24px', background: '#FFFFFF' }}>
            <div className="table-container">
              <table className="custom-table">
                <thead>
                  <tr>
                    <th>Invoice #</th>
                    <th>Patient</th>
                    <th>Amount</th>
                    <th>Description</th>
                    <th>Status</th>
                    <th>Date</th>
                  </tr>
                </thead>
                <tbody>
                  {payments.map(p => (
                    <tr key={p._id}>
                      <td style={{ fontWeight: '700' }}><code>{p.invoiceNumber}</code></td>
                      <td>{p.patient?.name || 'Walk-in Patient'}</td>
                      <td style={{ fontWeight: '700', color: '#0D9488' }}>₹{p.amount}</td>
                      <td>{p.description}</td>
                      <td>
                        <span className={`badge ${p.status === 'Paid' ? 'badge-success' : 'badge-warning'}`}>
                          {p.status}
                        </span>
                      </td>
                      <td>{new Date(p.date || p.createdAt).toLocaleDateString()}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      )}

    </div>
  );
}
