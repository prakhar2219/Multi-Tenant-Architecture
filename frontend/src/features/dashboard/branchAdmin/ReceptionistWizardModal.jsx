import React, { useState, useEffect } from 'react';
import { useAppContext } from '../../../context/AppContext';

const STANDARD_SCHEDULE = [
  { day: 'Monday', isWorking: true, startTime: '09:00 AM', endTime: '05:00 PM', breakStart: '01:00 PM', breakEnd: '02:00 PM' },
  { day: 'Tuesday', isWorking: true, startTime: '09:00 AM', endTime: '05:00 PM', breakStart: '01:00 PM', breakEnd: '02:00 PM' },
  { day: 'Wednesday', isWorking: true, startTime: '09:00 AM', endTime: '05:00 PM', breakStart: '01:00 PM', breakEnd: '02:00 PM' },
  { day: 'Thursday', isWorking: true, startTime: '09:00 AM', endTime: '05:00 PM', breakStart: '01:00 PM', breakEnd: '02:00 PM' },
  { day: 'Friday', isWorking: true, startTime: '09:00 AM', endTime: '05:00 PM', breakStart: '01:00 PM', breakEnd: '02:00 PM' },
  { day: 'Saturday', isWorking: true, startTime: '09:00 AM', endTime: '01:00 PM', breakStart: '', breakEnd: '' },
  { day: 'Sunday', isWorking: false, startTime: '09:00 AM', endTime: '05:00 PM', breakStart: '', breakEnd: '' }
];

const WEEKDAY_SCHEDULE = [
  { day: 'Monday', isWorking: true, startTime: '09:00 AM', endTime: '05:00 PM', breakStart: '01:00 PM', breakEnd: '02:00 PM' },
  { day: 'Tuesday', isWorking: true, startTime: '09:00 AM', endTime: '05:00 PM', breakStart: '01:00 PM', breakEnd: '02:00 PM' },
  { day: 'Wednesday', isWorking: true, startTime: '09:00 AM', endTime: '05:00 PM', breakStart: '01:00 PM', breakEnd: '02:00 PM' },
  { day: 'Thursday', isWorking: true, startTime: '09:00 AM', endTime: '05:00 PM', breakStart: '01:00 PM', breakEnd: '02:00 PM' },
  { day: 'Friday', isWorking: true, startTime: '09:00 AM', endTime: '05:00 PM', breakStart: '01:00 PM', breakEnd: '02:00 PM' },
  { day: 'Saturday', isWorking: false, startTime: '09:00 AM', endTime: '01:00 PM', breakStart: '', breakEnd: '' },
  { day: 'Sunday', isWorking: false, startTime: '09:00 AM', endTime: '05:00 PM', breakStart: '', breakEnd: '' }
];

export default function ReceptionistWizardModal({ isOpen, onClose, receptionist, onSuccess }) {
  const { apiFetch, user, branches } = useAppContext();
  const isEditing = Boolean(receptionist && receptionist._id);

  const [currentStep, setCurrentStep] = useState(1);
  const [submitting, setSubmitting] = useState(false);
  const [errorMsg, setErrorMsg] = useState('');

  // Step 1: Basic Info
  const [formData, setFormData] = useState({
    name: '',
    email: '',
    phone: '',
    employeeId: '',
    joiningDate: new Date().toISOString().split('T')[0],
    notes: 'Handles front desk operations and patient coordination. Trained in appointment scheduling and payments.',
    status: 'Active',
    password: 'receptionist123'
  });

  // Step 2: Schedule
  const [scheduleTemplate, setScheduleTemplate] = useState('standard');
  const [weeklySchedule, setWeeklySchedule] = useState(STANDARD_SCHEDULE);

  // Step 4: Confirmation checkbox
  const [confirmAccuracy, setConfirmAccuracy] = useState(true);

  // Initialize or reset form
  useEffect(() => {
    if (receptionist) {
      setFormData({
        name: receptionist.name || '',
        email: receptionist.email || '',
        phone: receptionist.phone || '',
        employeeId: receptionist.employeeId || '',
        joiningDate: receptionist.joiningDate ? new Date(receptionist.joiningDate).toISOString().split('T')[0] : new Date().toISOString().split('T')[0],
        notes: receptionist.notes || 'Handles front desk operations and patient coordination. Trained in appointment scheduling and payments.',
        status: receptionist.status || 'Active',
        password: ''
      });

      if (receptionist.weeklySchedule && receptionist.weeklySchedule.length > 0) {
        setWeeklySchedule(receptionist.weeklySchedule.map(item => ({
          day: item.day,
          isWorking: Boolean(item.isWorking),
          startTime: item.startTime || '09:00 AM',
          endTime: item.endTime || '05:00 PM',
          breakStart: item.breakStart || (item.breaks && item.breaks[0]?.startTime) || '01:00 PM',
          breakEnd: item.breakEnd || (item.breaks && item.breaks[0]?.endTime) || '02:00 PM',
          breaks: item.breaks || []
        })));
        setScheduleTemplate('custom');
      } else {
        setWeeklySchedule(STANDARD_SCHEDULE);
      }
    } else {
      setFormData({
        name: '',
        email: '',
        phone: '',
        employeeId: `EMP-00${Math.floor(Math.random() * 90) + 10}`,
        joiningDate: new Date().toISOString().split('T')[0],
        notes: 'Handles front desk operations and patient coordination. Trained in appointment scheduling and payments.',
        status: 'Active',
        password: 'receptionist123'
      });
      setWeeklySchedule(STANDARD_SCHEDULE);
      setScheduleTemplate('standard');
    }
    setCurrentStep(1);
    setErrorMsg('');
  }, [receptionist, isOpen]);

  if (!isOpen) return null;

  // Handle template change
  const handleTemplateChange = (tmpl) => {
    setScheduleTemplate(tmpl);
    if (tmpl === 'standard') {
      setWeeklySchedule(STANDARD_SCHEDULE);
    } else if (tmpl === 'weekday') {
      setWeeklySchedule(WEEKDAY_SCHEDULE);
    }
  };

  // Toggle Day Working
  const handleToggleDay = (dayIndex) => {
    const updated = [...weeklySchedule];
    updated[dayIndex] = {
      ...updated[dayIndex],
      isWorking: !updated[dayIndex].isWorking
    };
    setWeeklySchedule(updated);
    setScheduleTemplate('custom');
  };

  // Update Day Hours
  const handleDayTimeChange = (dayIndex, field, value) => {
    const updated = [...weeklySchedule];
    updated[dayIndex] = {
      ...updated[dayIndex],
      [field]: value
    };
    setWeeklySchedule(updated);
    setScheduleTemplate('custom');
  };

  // Form Validation
  const validateStep = () => {
    setErrorMsg('');
    if (currentStep === 1) {
      if (!formData.name.trim()) {
        setErrorMsg('Please enter the full name.');
        return false;
      }
      if (!formData.email.trim() || !formData.email.includes('@')) {
        setErrorMsg('Please enter a valid email address.');
        return false;
      }
      if (!formData.phone.trim()) {
        setErrorMsg('Please enter a valid contact phone number.');
        return false;
      }
    }
    return true;
  };

  const handleNext = () => {
    if (validateStep()) {
      setCurrentStep(prev => Math.min(prev + 1, 4));
    }
  };

  const handleBack = () => {
    setErrorMsg('');
    setCurrentStep(prev => Math.max(prev - 1, 1));
  };

  // Final Submit
  const handleSubmit = async () => {
    if (!confirmAccuracy) {
      setErrorMsg('Please confirm the details are accurate before proceeding.');
      return;
    }

    try {
      setSubmitting(true);
      setErrorMsg('');

      // Format schedule
      const formattedSchedule = weeklySchedule.map(s => ({
        day: s.day,
        isWorking: s.isWorking,
        startTime: s.isWorking ? s.startTime : '-',
        endTime: s.isWorking ? s.endTime : '-',
        breakStart: s.isWorking ? s.breakStart : '',
        breakEnd: s.isWorking ? s.breakEnd : '',
        breakTime: s.isWorking && s.breakStart && s.breakEnd ? `${s.breakStart} – ${s.breakEnd}` : '-',
        breaks: s.isWorking && s.breakStart && s.breakEnd ? [{ startTime: s.breakStart, endTime: s.breakEnd }] : []
      }));

      const payload = {
        name: formData.name.trim(),
        email: formData.email.trim().toLowerCase(),
        phone: formData.phone.trim(),
        employeeId: formData.employeeId.trim(),
        joiningDate: formData.joiningDate,
        notes: formData.notes.trim(),
        status: formData.status,
        weeklySchedule: formattedSchedule
      };

      if (!isEditing && formData.password) {
        payload.password = formData.password;
      }

      let res;
      if (isEditing) {
        res = await apiFetch(`/receptionists/${receptionist._id}`, {
          method: 'PUT',
          body: JSON.stringify(payload)
        });
      } else {
        res = await apiFetch('/receptionists', {
          method: 'POST',
          body: JSON.stringify(payload)
        });
      }

      if (res && res.success) {
        if (onSuccess) onSuccess(res.data);
        onClose();
      } else {
        setErrorMsg(res?.message || 'Failed to save receptionist profile.');
      }
    } catch (err) {
      console.error('Submit receptionist error:', err);
      setErrorMsg(err.message || 'An unexpected error occurred while saving.');
    } finally {
      setSubmitting(false);
    }
  };

  const currentBranchName = (branches && branches[0]?.name) || 'Varanasi Branch';

  return (
    <div style={{
      position: 'fixed',
      top: 0,
      left: 0,
      right: 0,
      bottom: 0,
      backgroundColor: 'rgba(15, 23, 42, 0.65)',
      backdropFilter: 'blur(4px)',
      display: 'flex',
      alignItems: 'center',
      justifyContent: 'center',
      zIndex: 9999,
      padding: '20px'
    }}>
      <div style={{
        background: '#FFFFFF',
        borderRadius: '16px',
        width: '100%',
        maxWidth: '740px',
        maxHeight: '90vh',
        display: 'flex',
        flexDirection: 'column',
        boxShadow: '0 25px 50px -12px rgba(0, 0, 0, 0.25)',
        overflow: 'hidden',
        animation: 'modalSlideIn 0.25s ease-out'
      }}>
        {/* Header */}
        <div style={{
          padding: '20px 28px',
          borderBottom: '1px solid #E2E8F0',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between',
          background: '#FAFAFA'
        }}>
          <div>
            <h2 style={{ fontSize: '1.25rem', fontWeight: '700', color: '#0F172A', margin: 0 }}>
              {isEditing ? 'Edit Receptionist' : 'Add New Receptionist'}
            </h2>
            <p style={{ fontSize: '0.85rem', color: '#64748B', margin: '4px 0 0 0' }}>
              {isEditing ? 'Update receptionist details, schedule, and permissions' : 'Create a front-desk account for patient reception & scheduling'}
            </p>
          </div>
          <button
            onClick={onClose}
            id="close-receptionist-wizard-btn"
            style={{
              background: 'transparent',
              border: 'none',
              fontSize: '1.2rem',
              color: '#94A3B8',
              cursor: 'pointer',
              padding: '6px 10px',
              borderRadius: '8px',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center'
            }}
          >
            ✕
          </button>
        </div>

        {/* Stepper Steps Bar */}
        <div style={{
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between',
          padding: '14px 28px',
          background: '#F8FAFC',
          borderBottom: '1px solid #E2E8F0'
        }}>
          {[
            { num: 1, label: 'Basic Info' },
            { num: 2, label: 'Work Schedule' },
            { num: 3, label: 'Account Access' },
            { num: 4, label: 'Review' }
          ].map(step => {
            const isCompleted = currentStep > step.num;
            const isCurrent = currentStep === step.num;
            return (
              <div
                key={step.num}
                onClick={() => { if (step.num < currentStep) setCurrentStep(step.num); }}
                style={{
                  display: 'flex',
                  alignItems: 'center',
                  gap: '8px',
                  cursor: step.num < currentStep ? 'pointer' : 'default',
                  opacity: isCurrent || isCompleted ? 1 : 0.6
                }}
              >
                <div style={{
                  width: '28px',
                  height: '28px',
                  borderRadius: '50%',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  fontSize: '0.8rem',
                  fontWeight: '700',
                  background: isCurrent ? '#0D9488' : isCompleted ? '#0F766E' : '#E2E8F0',
                  color: isCurrent || isCompleted ? '#FFFFFF' : '#64748B',
                  transition: 'all 0.2s'
                }}>
                  {isCompleted ? '✓' : step.num}
                </div>
                <span style={{
                  fontSize: '0.85rem',
                  fontWeight: isCurrent ? '700' : '500',
                  color: isCurrent ? '#0F766E' : '#475569'
                }}>
                  {step.label}
                </span>
              </div>
            );
          })}
        </div>

        {/* Error Notification */}
        {errorMsg && (
          <div style={{
            padding: '10px 24px',
            background: '#FEF2F2',
            color: '#DC2626',
            borderBottom: '1px solid #FEE2E2',
            fontSize: '0.85rem',
            display: 'flex',
            alignItems: 'center',
            gap: '8px'
          }}>
            <span>⚠️</span>
            <span>{errorMsg}</span>
          </div>
        )}

        {/* Modal Scrollable Body */}
        <div style={{
          padding: '24px 28px',
          overflowY: 'auto',
          flex: 1
        }}>
          {/* STEP 1: Basic Information */}
          {currentStep === 1 && (
            <div style={{ display: 'flex', flexDirection: 'column', gap: '18px' }}>
              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '16px' }}>
                <div>
                  <label style={{ display: 'block', fontSize: '0.82rem', fontWeight: '600', color: '#334155', marginBottom: '6px' }}>
                    Full Name <span style={{ color: '#EF4444' }}>*</span>
                  </label>
                  <input
                    type="text"
                    id="rec-wizard-name"
                    value={formData.name}
                    onChange={e => setFormData({ ...formData, name: e.target.value })}
                    placeholder="e.g. Rahul Sharma"
                    style={{
                      width: '100%',
                      padding: '10px 14px',
                      borderRadius: '8px',
                      border: '1px solid #CBD5E1',
                      fontSize: '0.9rem',
                      outline: 'none'
                    }}
                  />
                </div>

                <div>
                  <label style={{ display: 'block', fontSize: '0.82rem', fontWeight: '600', color: '#334155', marginBottom: '6px' }}>
                    Email Address <span style={{ color: '#EF4444' }}>*</span>
                  </label>
                  <input
                    type="email"
                    id="rec-wizard-email"
                    value={formData.email}
                    onChange={e => setFormData({ ...formData, email: e.target.value })}
                    placeholder="e.g. rahul@carestack.com"
                    style={{
                      width: '100%',
                      padding: '10px 14px',
                      borderRadius: '8px',
                      border: '1px solid #CBD5E1',
                      fontSize: '0.9rem',
                      outline: 'none'
                    }}
                  />
                </div>
              </div>

              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '16px' }}>
                <div>
                  <label style={{ display: 'block', fontSize: '0.82rem', fontWeight: '600', color: '#334155', marginBottom: '6px' }}>
                    Phone Number <span style={{ color: '#EF4444' }}>*</span>
                  </label>
                  <input
                    type="text"
                    id="rec-wizard-phone"
                    value={formData.phone}
                    onChange={e => setFormData({ ...formData, phone: e.target.value })}
                    placeholder="e.g. +91 98765 43210"
                    style={{
                      width: '100%',
                      padding: '10px 14px',
                      borderRadius: '8px',
                      border: '1px solid #CBD5E1',
                      fontSize: '0.9rem',
                      outline: 'none'
                    }}
                  />
                </div>

                <div>
                  <label style={{ display: 'block', fontSize: '0.82rem', fontWeight: '600', color: '#334155', marginBottom: '6px' }}>
                    Employee ID
                  </label>
                  <input
                    type="text"
                    id="rec-wizard-empid"
                    value={formData.employeeId}
                    onChange={e => setFormData({ ...formData, employeeId: e.target.value })}
                    placeholder="e.g. EMP-001"
                    style={{
                      width: '100%',
                      padding: '10px 14px',
                      borderRadius: '8px',
                      border: '1px solid #CBD5E1',
                      fontSize: '0.9rem',
                      outline: 'none'
                    }}
                  />
                </div>
              </div>

              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '16px' }}>
                <div>
                  <label style={{ display: 'block', fontSize: '0.82rem', fontWeight: '600', color: '#334155', marginBottom: '6px' }}>
                    Joining Date
                  </label>
                  <input
                    type="date"
                    id="rec-wizard-date"
                    value={formData.joiningDate}
                    onChange={e => setFormData({ ...formData, joiningDate: e.target.value })}
                    style={{
                      width: '100%',
                      padding: '10px 14px',
                      borderRadius: '8px',
                      border: '1px solid #CBD5E1',
                      fontSize: '0.9rem',
                      outline: 'none'
                    }}
                  />
                </div>

                <div>
                  <label style={{ display: 'block', fontSize: '0.82rem', fontWeight: '600', color: '#334155', marginBottom: '6px' }}>
                    Branch Assignment
                  </label>
                  <div style={{
                    padding: '10px 14px',
                    borderRadius: '8px',
                    background: '#F1F5F9',
                    color: '#334155',
                    fontSize: '0.9rem',
                    fontWeight: '600',
                    display: 'flex',
                    alignItems: 'center',
                    gap: '8px'
                  }}>
                    <span>📍</span>
                    <span>{currentBranchName}</span>
                  </div>
                </div>
              </div>

              <div>
                <label style={{ display: 'block', fontSize: '0.82rem', fontWeight: '600', color: '#334155', marginBottom: '6px' }}>
                  Notes & Responsibilities
                </label>
                <textarea
                  id="rec-wizard-notes"
                  rows={3}
                  value={formData.notes}
                  onChange={e => setFormData({ ...formData, notes: e.target.value })}
                  placeholder="Primary duties, desk shifts, front-office focus..."
                  style={{
                    width: '100%',
                    padding: '10px 14px',
                    borderRadius: '8px',
                    border: '1px solid #CBD5E1',
                    fontSize: '0.88rem',
                    outline: 'none',
                    resize: 'vertical'
                  }}
                />
              </div>
            </div>
          )}

          {/* STEP 2: Work Schedule */}
          {currentStep === 2 && (
            <div>
              {/* Template Buttons */}
              <div style={{
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'space-between',
                marginBottom: '16px',
                padding: '12px 16px',
                background: '#F8FAFC',
                borderRadius: '10px',
                border: '1px solid #E2E8F0'
              }}>
                <span style={{ fontSize: '0.85rem', fontWeight: '600', color: '#475569' }}>
                  Quick Schedule Templates:
                </span>
                <div style={{ display: 'flex', gap: '8px' }}>
                  {[
                    { id: 'standard', label: 'Standard (Mon–Sat 9AM–5PM)' },
                    { id: 'weekday', label: 'Weekday (Mon–Fri 9AM–5PM)' }
                  ].map(tmpl => (
                    <button
                      key={tmpl.id}
                      type="button"
                      onClick={() => handleTemplateChange(tmpl.id)}
                      style={{
                        padding: '6px 12px',
                        borderRadius: '6px',
                        border: scheduleTemplate === tmpl.id ? '1px solid #0D9488' : '1px solid #CBD5E1',
                        background: scheduleTemplate === tmpl.id ? '#E6F4F2' : '#FFFFFF',
                        color: scheduleTemplate === tmpl.id ? '#0F766E' : '#475569',
                        fontSize: '0.8rem',
                        fontWeight: '600',
                        cursor: 'pointer'
                      }}
                    >
                      {tmpl.label}
                    </button>
                  ))}
                </div>
              </div>

              {/* Day-by-Day Schedule List */}
              <div style={{ display: 'flex', flexDirection: 'column', gap: '10px' }}>
                {weeklySchedule.map((item, idx) => (
                  <div
                    key={item.day}
                    style={{
                      display: 'grid',
                      gridTemplateColumns: '120px 80px 1fr 1fr',
                      alignItems: 'center',
                      gap: '12px',
                      padding: '10px 14px',
                      borderRadius: '8px',
                      background: item.isWorking ? '#FFFFFF' : '#F8FAFC',
                      border: '1px solid #E2E8F0'
                    }}
                  >
                    <span style={{ fontWeight: '600', fontSize: '0.88rem', color: item.isWorking ? '#0F172A' : '#94A3B8' }}>
                      {item.day}
                    </span>

                    {/* Toggle Switch */}
                    <button
                      type="button"
                      onClick={() => handleToggleDay(idx)}
                      style={{
                        padding: '4px 10px',
                        borderRadius: '20px',
                        border: 'none',
                        background: item.isWorking ? '#10B981' : '#CBD5E1',
                        color: '#FFFFFF',
                        fontSize: '0.75rem',
                        fontWeight: '700',
                        cursor: 'pointer',
                        textAlign: 'center'
                      }}
                    >
                      {item.isWorking ? 'ON' : 'OFF'}
                    </button>

                    {item.isWorking ? (
                      <>
                        <div style={{ display: 'flex', alignItems: 'center', gap: '6px' }}>
                          <span style={{ fontSize: '0.75rem', color: '#64748B', fontWeight: '500' }}>Shift:</span>
                          <input
                            type="text"
                            value={item.startTime}
                            onChange={e => handleDayTimeChange(idx, 'startTime', e.target.value)}
                            style={{ width: '85px', padding: '4px 6px', fontSize: '0.8rem', border: '1px solid #CBD5E1', borderRadius: '4px' }}
                          />
                          <span style={{ fontSize: '0.75rem', color: '#94A3B8' }}>–</span>
                          <input
                            type="text"
                            value={item.endTime}
                            onChange={e => handleDayTimeChange(idx, 'endTime', e.target.value)}
                            style={{ width: '85px', padding: '4px 6px', fontSize: '0.8rem', border: '1px solid #CBD5E1', borderRadius: '4px' }}
                          />
                        </div>

                        <div style={{ display: 'flex', alignItems: 'center', gap: '6px' }}>
                          <span style={{ fontSize: '0.75rem', color: '#64748B', fontWeight: '500' }}>Break:</span>
                          <input
                            type="text"
                            value={item.breakStart}
                            placeholder="01:00 PM"
                            onChange={e => handleDayTimeChange(idx, 'breakStart', e.target.value)}
                            style={{ width: '85px', padding: '4px 6px', fontSize: '0.8rem', border: '1px solid #CBD5E1', borderRadius: '4px' }}
                          />
                          <span style={{ fontSize: '0.75rem', color: '#94A3B8' }}>–</span>
                          <input
                            type="text"
                            value={item.breakEnd}
                            placeholder="02:00 PM"
                            onChange={e => handleDayTimeChange(idx, 'breakEnd', e.target.value)}
                            style={{ width: '85px', padding: '4px 6px', fontSize: '0.8rem', border: '1px solid #CBD5E1', borderRadius: '4px' }}
                          />
                        </div>
                      </>
                    ) : (
                      <span style={{ gridColumn: 'span 2', fontSize: '0.82rem', color: '#94A3B8', fontStyle: 'italic' }}>
                        Weekly Off (Desk Closed)
                      </span>
                    )}
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* STEP 3: Account Access */}
          {currentStep === 3 && (
            <div style={{ display: 'flex', flexDirection: 'column', gap: '18px' }}>
              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '16px' }}>
                <div>
                  <label style={{ display: 'block', fontSize: '0.82rem', fontWeight: '600', color: '#334155', marginBottom: '6px' }}>
                    System Role
                  </label>
                  <div style={{
                    padding: '10px 14px',
                    borderRadius: '8px',
                    background: '#F1F5F9',
                    color: '#0F766E',
                    fontSize: '0.9rem',
                    fontWeight: '700',
                    display: 'flex',
                    alignItems: 'center',
                    gap: '8px'
                  }}>
                    <span>👤</span>
                    <span>RECEPTIONIST (Staff)</span>
                  </div>
                </div>

                <div>
                  <label style={{ display: 'block', fontSize: '0.82rem', fontWeight: '600', color: '#334155', marginBottom: '6px' }}>
                    Account Status
                  </label>
                  <select
                    id="rec-wizard-status"
                    value={formData.status}
                    onChange={e => setFormData({ ...formData, status: e.target.value })}
                    style={{
                      width: '100%',
                      padding: '10px 14px',
                      borderRadius: '8px',
                      border: '1px solid #CBD5E1',
                      fontSize: '0.9rem',
                      outline: 'none',
                      background: '#FFFFFF'
                    }}
                  >
                    <option value="Active">Active (Full access)</option>
                    <option value="On Leave">On Leave (Temporarily paused)</option>
                    <option value="Inactive">Inactive (Login disabled)</option>
                  </select>
                </div>
              </div>

              {!isEditing && (
                <div>
                  <label style={{ display: 'block', fontSize: '0.82rem', fontWeight: '600', color: '#334155', marginBottom: '6px' }}>
                    Initial Temporary Password
                  </label>
                  <input
                    type="text"
                    id="rec-wizard-password"
                    value={formData.password}
                    onChange={e => setFormData({ ...formData, password: e.target.value })}
                    placeholder="receptionist123"
                    style={{
                      width: '100%',
                      padding: '10px 14px',
                      borderRadius: '8px',
                      border: '1px solid #CBD5E1',
                      fontSize: '0.9rem',
                      outline: 'none'
                    }}
                  />
                  <span style={{ fontSize: '0.78rem', color: '#64748B', marginTop: '4px', display: 'block' }}>
                    The receptionist can change this password after their first login.
                  </span>
                </div>
              )}

              {/* Permissions scope card */}
              <div style={{
                padding: '16px',
                borderRadius: '10px',
                background: '#F8FAFC',
                border: '1px solid #E2E8F0'
              }}>
                <h4 style={{ margin: '0 0 10px 0', fontSize: '0.88rem', color: '#0F172A', fontWeight: '700' }}>
                  Configured Branch Permissions:
                </h4>
                <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '10px' }}>
                  {[
                    'Patient Registration & Check-in',
                    'Appointment Booking & Rescheduling',
                    'Payment Collection & Receipt Printing',
                    'Daily Desk Attendance Logs',
                    'Therapist Calendar Inspection',
                    'Front-Office Inquiries & Follow-ups'
                  ].map((perm, idx) => (
                    <div key={idx} style={{ display: 'flex', alignItems: 'center', gap: '8px', fontSize: '0.82rem', color: '#334155' }}>
                      <span style={{ color: '#10B981', fontWeight: '700' }}>✓</span>
                      <span>{perm}</span>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          )}

          {/* STEP 4: Review */}
          {currentStep === 4 && (
            <div style={{ display: 'flex', flexDirection: 'column', gap: '18px' }}>
              <div style={{
                padding: '20px',
                borderRadius: '12px',
                background: '#F8FAFC',
                border: '1px solid #E2E8F0',
                display: 'flex',
                alignItems: 'center',
                gap: '18px'
              }}>
                <div style={{
                  width: '56px',
                  height: '56px',
                  borderRadius: '50%',
                  background: '#0D9488',
                  color: '#FFFFFF',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  fontSize: '1.25rem',
                  fontWeight: '700'
                }}>
                  {formData.name.split(' ').map(n => n[0]).join('').slice(0, 2).toUpperCase() || 'RC'}
                </div>
                <div>
                  <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
                    <h3 style={{ margin: 0, fontSize: '1.15rem', color: '#0F172A' }}>{formData.name}</h3>
                    <span style={{
                      padding: '3px 8px',
                      borderRadius: '12px',
                      fontSize: '0.72rem',
                      fontWeight: '700',
                      background: formData.status === 'Active' ? '#DCFCE7' : formData.status === 'On Leave' ? '#FEF3C7' : '#F1F5F9',
                      color: formData.status === 'Active' ? '#166534' : formData.status === 'On Leave' ? '#92400E' : '#475569'
                    }}>
                      {formData.status}
                    </span>
                  </div>
                  <div style={{ fontSize: '0.82rem', color: '#64748B', marginTop: '4px' }}>
                    {formData.employeeId && <span>{formData.employeeId} • </span>}
                    <span>{formData.email}</span>
                    <span> • {formData.phone}</span>
                  </div>
                </div>
              </div>

              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '16px' }}>
                <div style={{ padding: '14px', borderRadius: '10px', background: '#FFFFFF', border: '1px solid #E2E8F0' }}>
                  <span style={{ fontSize: '0.75rem', textTransform: 'uppercase', color: '#64748B', fontWeight: '700', letterSpacing: '0.5px' }}>
                    Branch & Role
                  </span>
                  <div style={{ fontSize: '0.9rem', color: '#0F172A', fontWeight: '600', marginTop: '4px' }}>
                    {currentBranchName}
                  </div>
                  <div style={{ fontSize: '0.82rem', color: '#64748B', marginTop: '2px' }}>
                    Front Desk Receptionist
                  </div>
                </div>

                <div style={{ padding: '14px', borderRadius: '10px', background: '#FFFFFF', border: '1px solid #E2E8F0' }}>
                  <span style={{ fontSize: '0.75rem', textTransform: 'uppercase', color: '#64748B', fontWeight: '700', letterSpacing: '0.5px' }}>
                    Working Days & Shifts
                  </span>
                  <div style={{ fontSize: '0.9rem', color: '#0F172A', fontWeight: '600', marginTop: '4px' }}>
                    {weeklySchedule.filter(w => w.isWorking).length} days / week
                  </div>
                  <div style={{ fontSize: '0.82rem', color: '#64748B', marginTop: '2px' }}>
                    {weeklySchedule.find(w => w.isWorking)?.startTime || '9:00 AM'} – {weeklySchedule.find(w => w.isWorking)?.endTime || '5:00 PM'}
                  </div>
                </div>
              </div>

              {formData.notes && (
                <div style={{ padding: '14px', borderRadius: '10px', background: '#FFFFFF', border: '1px solid #E2E8F0' }}>
                  <span style={{ fontSize: '0.75rem', textTransform: 'uppercase', color: '#64748B', fontWeight: '700', letterSpacing: '0.5px' }}>
                    Notes & Responsibilities
                  </span>
                  <p style={{ margin: '4px 0 0 0', fontSize: '0.85rem', color: '#334155', lineHeight: 1.5 }}>
                    {formData.notes}
                  </p>
                </div>
              )}

              <div style={{ display: 'flex', alignItems: 'center', gap: '10px', marginTop: '6px' }}>
                <input
                  type="checkbox"
                  id="confirm-rec-checkbox"
                  checked={confirmAccuracy}
                  onChange={e => setConfirmAccuracy(e.target.checked)}
                  style={{ width: '16px', height: '16px', accentColor: '#0D9488', cursor: 'pointer' }}
                />
                <label htmlFor="confirm-rec-checkbox" style={{ fontSize: '0.84rem', color: '#334155', cursor: 'pointer' }}>
                  I confirm that the receptionist contact information, shift hours, and branch assignment are accurate.
                </label>
              </div>
            </div>
          )}
        </div>

        {/* Footer */}
        <div style={{
          padding: '16px 28px',
          borderTop: '1px solid #E2E8F0',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between',
          background: '#FAFAFA'
        }}>
          <button
            type="button"
            onClick={onClose}
            style={{
              padding: '9px 18px',
              borderRadius: '8px',
              border: '1px solid #CBD5E1',
              background: '#FFFFFF',
              color: '#475569',
              fontWeight: '600',
              fontSize: '0.86rem',
              cursor: 'pointer'
            }}
          >
            Cancel
          </button>

          <div style={{ display: 'flex', gap: '12px' }}>
            {currentStep > 1 && (
              <button
                type="button"
                id="rec-wizard-back-btn"
                onClick={handleBack}
                style={{
                  padding: '9px 18px',
                  borderRadius: '8px',
                  border: '1px solid #CBD5E1',
                  background: '#FFFFFF',
                  color: '#475569',
                  fontWeight: '600',
                  fontSize: '0.86rem',
                  cursor: 'pointer'
                }}
              >
                Back
              </button>
            )}

            {currentStep < 4 ? (
              <button
                type="button"
                id="rec-wizard-next-btn"
                onClick={handleNext}
                style={{
                  padding: '9px 20px',
                  borderRadius: '8px',
                  border: 'none',
                  background: '#0D9488',
                  color: '#FFFFFF',
                  fontWeight: '600',
                  fontSize: '0.86rem',
                  cursor: 'pointer',
                  boxShadow: '0 2px 4px rgba(13, 148, 136, 0.2)'
                }}
              >
                Next Step →
              </button>
            ) : (
              <button
                type="button"
                id="rec-wizard-submit-btn"
                disabled={submitting || !confirmAccuracy}
                onClick={handleSubmit}
                style={{
                  padding: '9px 22px',
                  borderRadius: '8px',
                  border: 'none',
                  background: submitting || !confirmAccuracy ? '#94A3B8' : '#0D9488',
                  color: '#FFFFFF',
                  fontWeight: '600',
                  fontSize: '0.86rem',
                  cursor: submitting || !confirmAccuracy ? 'not-allowed' : 'pointer',
                  boxShadow: '0 2px 4px rgba(13, 148, 136, 0.2)'
                }}
              >
                {submitting ? 'Saving...' : isEditing ? 'Save Changes' : 'Create Receptionist'}
              </button>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
