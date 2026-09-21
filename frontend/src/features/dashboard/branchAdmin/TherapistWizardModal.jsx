import React, { useState, useEffect } from 'react';

export default function TherapistWizardModal({ isOpen, onClose, onSave, therapistToEdit = null }) {
  const isEdit = Boolean(therapistToEdit);
  const [currentStep, setCurrentStep] = useState(1);
  const [submitting, setSubmitting] = useState(false);
  const [errorMsg, setErrorMsg] = useState('');

  // Form State
  const [title, setTitle] = useState('Dr.');
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [phone, setPhone] = useState('');
  const [gender, setGender] = useState('Female');
  const [profilePic, setProfilePic] = useState('https://images.unsplash.com/photo-1594824813501-483017f8b9e6?auto=format&fit=crop&q=80&w=150');

  // Step 2: Professional Details
  const [designation, setDesignation] = useState('Physiotherapist');
  const [specialization, setSpecialization] = useState('Orthopedic');
  const [qualification, setQualification] = useState('MPT (Orthopedic), BPT');
  const [experience, setExperience] = useState('5 Years');
  const [aboutMe, setAboutMe] = useState('');
  const [languages, setLanguages] = useState('English, Hindi');

  // Step 3: Services & Fees
  const [sessionFee, setSessionFee] = useState(1000);
  const [sessionDuration, setSessionDuration] = useState(60);
  const [servicesOffered, setServicesOffered] = useState([
    { name: 'Physiotherapy Session', duration: 60, fee: 1000, status: 'Active' },
    { name: 'Post-Surgical Rehab', duration: 60, fee: 1000, status: 'Active' },
    { name: 'Sports Injury Rehab', duration: 45, fee: 900, status: 'Active' },
    { name: 'Mobility Training', duration: 45, fee: 800, status: 'Active' }
  ]);

  // Step 4: Working Hours (Mon - Sun)
  const defaultSchedule = [
    { day: 'Monday', startTime: '9:00 AM', endTime: '5:00 PM', breakTime: '1:00 PM – 2:00 PM', breakStart: '1:00 PM', breakEnd: '2:00 PM', isWorking: true },
    { day: 'Tuesday', startTime: '9:00 AM', endTime: '5:00 PM', breakTime: '1:00 PM – 2:00 PM', breakStart: '1:00 PM', breakEnd: '2:00 PM', isWorking: true },
    { day: 'Wednesday', startTime: '9:00 AM', endTime: '5:00 PM', breakTime: '1:00 PM – 2:00 PM', breakStart: '1:00 PM', breakEnd: '2:00 PM', isWorking: true },
    { day: 'Thursday', startTime: '9:00 AM', endTime: '5:00 PM', breakTime: '1:00 PM – 2:00 PM', breakStart: '1:00 PM', breakEnd: '2:00 PM', isWorking: true },
    { day: 'Friday', startTime: '9:00 AM', endTime: '5:00 PM', breakTime: '1:00 PM – 2:00 PM', breakStart: '1:00 PM', breakEnd: '2:00 PM', isWorking: true },
    { day: 'Saturday', startTime: '9:00 AM', endTime: '1:00 PM', breakTime: '-', breakStart: '', breakEnd: '', isWorking: true },
    { day: 'Sunday', startTime: '-', endTime: '-', breakTime: '-', breakStart: '', breakEnd: '', isWorking: false }
  ];
  const [weeklySchedule, setWeeklySchedule] = useState(defaultSchedule);

  // Step 5: Account Access
  const [password, setPassword] = useState('therapist123');
  const [accountStatus, setAccountStatus] = useState('Active');

  useEffect(() => {
    if (therapistToEdit) {
      setTitle(therapistToEdit.title || 'Dr.');
      setName(therapistToEdit.name ? therapistToEdit.name.replace(/^Dr\.\s*/i, '') : '');
      setEmail(therapistToEdit.email || '');
      setPhone(therapistToEdit.phone || '');
      setGender(therapistToEdit.gender || 'Female');
      setProfilePic(therapistToEdit.profilePic || 'https://images.unsplash.com/photo-1594824813501-483017f8b9e6?auto=format&fit=crop&q=80&w=150');
      setDesignation(therapistToEdit.designation || 'Physiotherapist');
      setSpecialization(therapistToEdit.specialization || 'Orthopedic');
      setQualification(therapistToEdit.qualification || 'MPT (Orthopedic), BPT');
      setExperience(therapistToEdit.experience || '5 Years');
      setAboutMe(therapistToEdit.aboutMe || '');
      setLanguages(Array.isArray(therapistToEdit.languages) ? therapistToEdit.languages.join(', ') : 'English, Hindi');
      setSessionFee(therapistToEdit.appointmentFee || 1000);
      setSessionDuration(therapistToEdit.sessionDuration || 60);
      if (therapistToEdit.servicesOffered && therapistToEdit.servicesOffered.length > 0) {
        setServicesOffered(therapistToEdit.servicesOffered);
      }
      if (therapistToEdit.weeklySchedule && therapistToEdit.weeklySchedule.length > 0) {
        setWeeklySchedule(therapistToEdit.weeklySchedule);
      }
      setAccountStatus(therapistToEdit.therapistStatus || therapistToEdit.status || 'Active');
    } else {
      // Reset defaults for Add
      setTitle('Dr.');
      setName('');
      setEmail('');
      setPhone('');
      setGender('Female');
      setProfilePic('https://images.unsplash.com/photo-1594824813501-483017f8b9e6?auto=format&fit=crop&q=80&w=150');
      setDesignation('Physiotherapist');
      setSpecialization('Orthopedic');
      setQualification('MPT (Orthopedic), BPT');
      setExperience('5 Years');
      setAboutMe('');
      setLanguages('English, Hindi');
      setSessionFee(1000);
      setSessionDuration(60);
      setServicesOffered([
        { name: 'Physiotherapy Session', duration: 60, fee: 1000, status: 'Active' },
        { name: 'Post-Surgical Rehab', duration: 60, fee: 1000, status: 'Active' },
        { name: 'Sports Injury Rehab', duration: 45, fee: 900, status: 'Active' },
        { name: 'Mobility Training', duration: 45, fee: 800, status: 'Active' }
      ]);
      setWeeklySchedule(defaultSchedule);
      setPassword('therapist123');
      setAccountStatus('Active');
    }
    setCurrentStep(1);
    setErrorMsg('');
  }, [therapistToEdit, isOpen]);

  if (!isOpen) return null;

  const steps = [
    { num: 1, title: 'Basic Information' },
    { num: 2, title: 'Professional Details' },
    { num: 3, title: 'Services & Fees' },
    { num: 4, title: 'Working Hours' },
    { num: 5, title: 'Account Access' }
  ];

  const handleNext = () => {
    setErrorMsg('');
    if (currentStep === 1) {
      if (!name.trim()) {
        setErrorMsg('Please enter therapist full name');
        return;
      }
      if (!email.trim() || !email.includes('@')) {
        setErrorMsg('Please enter a valid email address');
        return;
      }
    }
    if (currentStep < 5) {
      setCurrentStep(currentStep + 1);
    }
  };

  const handlePrev = () => {
    setErrorMsg('');
    if (currentStep > 1) {
      setCurrentStep(currentStep - 1);
    }
  };

  const handleScheduleDayChange = (index, field, value) => {
    const updated = [...weeklySchedule];
    updated[index] = { ...updated[index], [field]: value };
    setWeeklySchedule(updated);
  };

  const handleServiceChange = (index, field, value) => {
    const updated = [...servicesOffered];
    updated[index] = { ...updated[index], [field]: value };
    setServicesOffered(updated);
  };

  const handleAddService = () => {
    setServicesOffered([
      ...servicesOffered,
      { name: 'New Therapy Service', duration: 60, fee: sessionFee, status: 'Active' }
    ]);
  };

  const handleRemoveService = (index) => {
    setServicesOffered(servicesOffered.filter((_, i) => i !== index));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setErrorMsg('');
    setSubmitting(true);

    try {
      const payload = {
        title,
        name: name.startsWith('Dr.') ? name : `${title} ${name}`.trim(),
        email: email.trim(),
        phone: phone.trim(),
        gender,
        profilePic,
        designation,
        specialization,
        qualification,
        experience,
        aboutMe,
        languages: languages.split(',').map(l => l.trim()).filter(Boolean),
        sessionFee: Number(sessionFee),
        appointmentFee: Number(sessionFee),
        sessionDuration: Number(sessionDuration),
        workingHours: weeklySchedule[0] ? `${weeklySchedule[0].startTime} – ${weeklySchedule[0].endTime}` : '9:00 AM – 5:00 PM',
        workingDays: 'Mon – Sat',
        therapistStatus: accountStatus,
        servicesOffered,
        weeklySchedule,
        ...(isEdit ? {} : { password })
      };

      await onSave(payload, therapistToEdit?._id);
      onClose();
    } catch (err) {
      setErrorMsg(err.message || 'Failed to save therapist');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div style={backdropStyle} onClick={onClose}>
      <div style={containerStyle} onClick={e => e.stopPropagation()}>
        {/* Wizard Header */}
        <div style={headerStyle}>
          <div>
            <h2 style={{ margin: '0 0 4px 0', fontSize: '1.35rem', fontWeight: '800', color: '#0F172A' }}>
              {isEdit ? 'Edit Therapist' : 'Add Therapist'}
            </h2>
            <p style={{ margin: 0, fontSize: '0.84rem', color: '#64748B' }}>
              {isEdit ? 'Update therapist information, fees, and availability.' : 'Create a new therapist account for your branch.'}
            </p>
          </div>
          <button id="wizard-close-btn" onClick={onClose} style={closeBtnStyle}>✕</button>
        </div>

        {/* Wizard Body (2 Columns: Stepper Left, Form Right) */}
        <div style={bodyLayoutStyle}>
          {/* Stepper Sidebar */}
          <div style={stepperSidebarStyle}>
            {steps.map(s => {
              const isCurrent = currentStep === s.num;
              const isPast = currentStep > s.num;
              return (
                <div
                  key={s.num}
                  onClick={() => {
                    if (s.num <= currentStep || isEdit) setCurrentStep(s.num);
                  }}
                  style={{
                    display: 'flex',
                    alignItems: 'center',
                    gap: '12px',
                    padding: '12px 14px',
                    borderRadius: '12px',
                    background: isCurrent ? '#F0FDFA' : 'transparent',
                    cursor: 'pointer',
                    transition: 'all 0.15s ease'
                  }}
                >
                  <div
                    style={{
                      width: '28px',
                      height: '28px',
                      borderRadius: '50%',
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'center',
                      fontWeight: '800',
                      fontSize: '0.82rem',
                      background: isCurrent ? '#0D9488' : isPast ? '#DCFCE7' : '#F1F5F9',
                      color: isCurrent ? '#FFFFFF' : isPast ? '#15803D' : '#64748B'
                    }}
                  >
                    {isPast ? '✓' : s.num}
                  </div>
                  <span
                    style={{
                      fontWeight: isCurrent ? '800' : '600',
                      fontSize: '0.86rem',
                      color: isCurrent ? '#0F766E' : isPast ? '#334155' : '#64748B'
                    }}
                  >
                    {s.title}
                  </span>
                </div>
              );
            })}
          </div>

          {/* Form Content Area */}
          <div style={formContentStyle}>
            {errorMsg && (
              <div style={errorAlertStyle}>
                ⚠️ {errorMsg}
              </div>
            )}

            {/* STEP 1: BASIC INFORMATION */}
            {currentStep === 1 && (
              <div style={stepWrapStyle}>
                <h4 style={stepHeadingStyle}>Basic Information</h4>

                {/* Profile Photo */}
                <div style={{ display: 'flex', alignItems: 'center', gap: '20px', marginBottom: '16px' }}>
                  <img
                    src={profilePic || 'https://images.unsplash.com/photo-1594824813501-483017f8b9e6?auto=format&fit=crop&q=80&w=150'}
                    alt="Preview"
                    style={{ width: '70px', height: '70px', borderRadius: '50%', objectFit: 'cover', border: '3px solid #0D9488' }}
                  />
                  <div>
                    <label style={labelStyle}>Profile Photo</label>
                    <div style={{ display: 'flex', gap: '8px', alignItems: 'center' }}>
                      <input
                        type="text"
                        placeholder="Image URL or upload"
                        value={profilePic}
                        onChange={e => setProfilePic(e.target.value)}
                        style={{ ...inputStyle, width: '260px' }}
                      />
                    </div>
                    <div style={{ fontSize: '0.74rem', color: '#94A3B8', marginTop: '4px' }}>JPG, PNG (Max 2MB)</div>
                  </div>
                </div>

                {/* Name with Title Prefix */}
                <div>
                  <label style={labelStyle}>Full Name *</label>
                  <div style={{ display: 'flex', gap: '8px' }}>
                    <select
                      value={title}
                      onChange={e => setTitle(e.target.value)}
                      style={{ ...inputStyle, width: '90px' }}
                    >
                      <option value="Dr.">Dr.</option>
                      <option value="Mr.">Mr.</option>
                      <option value="Ms.">Ms.</option>
                    </select>
                    <input
                      id="wizard-name-input"
                      type="text"
                      required
                      placeholder="Enter full name (e.g. Priya Mehta)"
                      value={name}
                      onChange={e => setName(e.target.value)}
                      style={{ ...inputStyle, flex: 1 }}
                    />
                  </div>
                </div>

                {/* Email */}
                <div>
                  <label style={labelStyle}>Email Address *</label>
                  <input
                    id="wizard-email-input"
                    type="email"
                    required
                    placeholder="e.g. priya.mehta@carestack.com"
                    value={email}
                    onChange={e => setEmail(e.target.value)}
                    style={inputStyle}
                  />
                </div>

                {/* Phone with Country Code */}
                <div>
                  <label style={labelStyle}>Phone Number *</label>
                  <div style={{ display: 'flex', gap: '8px' }}>
                    <div style={{ padding: '10px 14px', background: '#F1F5F9', borderRadius: '8px', border: '1px solid #CBD5E1', fontWeight: '700', fontSize: '0.85rem', color: '#334155' }}>
                      🇮🇳 +91
                    </div>
                    <input
                      type="tel"
                      required
                      placeholder="Enter phone number"
                      value={phone}
                      onChange={e => setPhone(e.target.value)}
                      style={{ ...inputStyle, flex: 1 }}
                    />
                  </div>
                </div>

                {/* Gender */}
                <div>
                  <label style={labelStyle}>Gender</label>
                  <div style={{ display: 'flex', gap: '20px', marginTop: '6px' }}>
                    {['Male', 'Female', 'Other'].map(g => (
                      <label key={g} style={{ display: 'flex', alignItems: 'center', gap: '8px', cursor: 'pointer', fontSize: '0.86rem', color: '#334155' }}>
                        <input
                          type="radio"
                          name="wizard-gender"
                          checked={gender === g}
                          onChange={() => setGender(g)}
                          style={{ accentColor: '#0D9488' }}
                        />
                        <span>{g}</span>
                      </label>
                    ))}
                  </div>
                </div>
              </div>
            )}

            {/* STEP 2: PROFESSIONAL DETAILS */}
            {currentStep === 2 && (
              <div style={stepWrapStyle}>
                <h4 style={stepHeadingStyle}>Professional Details</h4>

                <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '14px' }}>
                  <div>
                    <label style={labelStyle}>Designation *</label>
                    <select
                      value={designation}
                      onChange={e => setDesignation(e.target.value)}
                      style={inputStyle}
                    >
                      <option value="Physiotherapist">Physiotherapist</option>
                      <option value="Occupational Therapist">Occupational Therapist</option>
                      <option value="Speech Therapist">Speech Therapist</option>
                      <option value="Clinical Psychologist">Clinical Psychologist</option>
                      <option value="Manual Therapist">Manual Therapist</option>
                      <option value="Pediatric Therapist">Pediatric Therapist</option>
                      <option value="Therapy Assistant">Therapy Assistant</option>
                    </select>
                  </div>
                  <div>
                    <label style={labelStyle}>Specialization *</label>
                    <select
                      value={specialization}
                      onChange={e => setSpecialization(e.target.value)}
                      style={inputStyle}
                    >
                      <option value="Orthopedic">Orthopedic</option>
                      <option value="Neurological">Neurological</option>
                      <option value="Mental Health">Mental Health</option>
                      <option value="Speech Therapy">Speech Therapy</option>
                      <option value="Pediatrics">Pediatrics</option>
                      <option value="Sports Therapy">Sports Therapy</option>
                      <option value="Rehabilitation">Rehabilitation</option>
                    </select>
                  </div>
                </div>

                <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '14px' }}>
                  <div>
                    <label style={labelStyle}>Qualification</label>
                    <input
                      type="text"
                      placeholder="e.g. MPT (Orthopedic), BPT"
                      value={qualification}
                      onChange={e => setQualification(e.target.value)}
                      style={inputStyle}
                    />
                  </div>
                  <div>
                    <label style={labelStyle}>Experience</label>
                    <input
                      type="text"
                      placeholder="e.g. 5 Years"
                      value={experience}
                      onChange={e => setExperience(e.target.value)}
                      style={inputStyle}
                    />
                  </div>
                </div>

                <div>
                  <label style={labelStyle}>Languages Spoken</label>
                  <input
                    type="text"
                    placeholder="Comma separated, e.g. English, Hindi"
                    value={languages}
                    onChange={e => setLanguages(e.target.value)}
                    style={inputStyle}
                  />
                </div>

                <div>
                  <label style={labelStyle}>About / Bio</label>
                  <textarea
                    rows={3}
                    placeholder="Specializes in orthopedic rehabilitation, sports injuries and post-surgical recovery..."
                    value={aboutMe}
                    onChange={e => setAboutMe(e.target.value)}
                    style={{ ...inputStyle, resize: 'vertical' }}
                  />
                </div>
              </div>
            )}

            {/* STEP 3: SERVICES & FEES */}
            {currentStep === 3 && (
              <div style={stepWrapStyle}>
                <h4 style={stepHeadingStyle}>Services & Fees</h4>

                <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '14px' }}>
                  <div>
                    <label style={labelStyle}>Standard Session Fee (₹) *</label>
                    <input
                      type="number"
                      min={0}
                      step={50}
                      value={sessionFee}
                      onChange={e => setSessionFee(Number(e.target.value))}
                      style={{ ...inputStyle, fontWeight: '700', color: '#0F766E' }}
                    />
                  </div>
                  <div>
                    <label style={labelStyle}>Default Session Duration</label>
                    <select
                      value={sessionDuration}
                      onChange={e => setSessionDuration(Number(e.target.value))}
                      style={inputStyle}
                    >
                      <option value={30}>30 minutes</option>
                      <option value={45}>45 minutes</option>
                      <option value={60}>60 minutes</option>
                      <option value={90}>90 minutes</option>
                    </select>
                  </div>
                </div>

                <div>
                  <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', margin: '14px 0 8px 0' }}>
                    <label style={{ ...labelStyle, margin: 0 }}>Assigned Clinical Services ({servicesOffered.length})</label>
                    <button
                      type="button"
                      onClick={handleAddService}
                      style={{ background: 'none', border: 'none', color: '#0D9488', fontWeight: '700', fontSize: '0.82rem', cursor: 'pointer' }}
                    >
                      + Add Service
                    </button>
                  </div>

                  <div style={{ display: 'flex', flexDirection: 'column', gap: '8px', maxHeight: '200px', overflowY: 'auto' }}>
                    {servicesOffered.map((srv, idx) => (
                      <div key={idx} style={{ display: 'flex', alignItems: 'center', gap: '8px', background: '#F8FAFC', padding: '8px 12px', borderRadius: '8px', border: '1px solid #E2E8F0' }}>
                        <input
                          type="text"
                          value={srv.name}
                          onChange={e => handleServiceChange(idx, 'name', e.target.value)}
                          style={{ ...inputStyle, flex: 2, padding: '6px 10px', fontSize: '0.82rem' }}
                        />
                        <select
                          value={srv.duration}
                          onChange={e => handleServiceChange(idx, 'duration', Number(e.target.value))}
                          style={{ ...inputStyle, flex: 1, padding: '6px 8px', fontSize: '0.82rem' }}
                        >
                          <option value={30}>30m</option>
                          <option value={45}>45m</option>
                          <option value={60}>60m</option>
                          <option value={90}>90m</option>
                        </select>
                        <input
                          type="number"
                          value={srv.fee}
                          onChange={e => handleServiceChange(idx, 'fee', Number(e.target.value))}
                          style={{ ...inputStyle, flex: 1, padding: '6px 10px', fontSize: '0.82rem', fontWeight: '700' }}
                        />
                        <button
                          type="button"
                          onClick={() => handleRemoveService(idx)}
                          style={{ background: 'none', border: 'none', color: '#EF4444', cursor: 'pointer', padding: '4px' }}
                        >
                          ✕
                        </button>
                      </div>
                    ))}
                  </div>
                </div>
              </div>
            )}

            {/* STEP 4: WORKING HOURS */}
            {currentStep === 4 && (
              <div style={stepWrapStyle}>
                <h4 style={stepHeadingStyle}>Weekly Working Hours</h4>

                <div style={{ display: 'flex', flexDirection: 'column', gap: '8px', maxHeight: '300px', overflowY: 'auto' }}>
                  {weeklySchedule.map((row, idx) => (
                    <div
                      key={row.day}
                      style={{
                        display: 'grid',
                        gridTemplateColumns: '100px 1fr 1fr 60px',
                        alignItems: 'center',
                        gap: '8px',
                        padding: '8px 12px',
                        borderRadius: '8px',
                        background: row.isWorking ? '#FFFFFF' : '#F1F5F9',
                        border: '1px solid #E2E8F0'
                      }}
                    >
                      <span style={{ fontWeight: '700', fontSize: '0.82rem', color: row.isWorking ? '#0F172A' : '#94A3B8' }}>
                        {row.day}
                      </span>
                      <input
                        type="text"
                        disabled={!row.isWorking}
                        value={row.startTime}
                        placeholder="Start (9:00 AM)"
                        onChange={e => handleScheduleDayChange(idx, 'startTime', e.target.value)}
                        style={{ ...inputStyle, padding: '6px 8px', fontSize: '0.78rem' }}
                      />
                      <input
                        type="text"
                        disabled={!row.isWorking}
                        value={row.endTime}
                        placeholder="End (5:00 PM)"
                        onChange={e => handleScheduleDayChange(idx, 'endTime', e.target.value)}
                        style={{ ...inputStyle, padding: '6px 8px', fontSize: '0.78rem' }}
                      />
                      <label style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', cursor: 'pointer' }}>
                        <input
                          type="checkbox"
                          checked={row.isWorking}
                          onChange={e => handleScheduleDayChange(idx, 'isWorking', e.target.checked)}
                          style={{ width: '16px', height: '16px', accentColor: '#0D9488' }}
                        />
                      </label>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {/* STEP 5: ACCOUNT ACCESS */}
            {currentStep === 5 && (
              <div style={stepWrapStyle}>
                <h4 style={stepHeadingStyle}>Account Access & Credentials</h4>

                <div>
                  <label style={labelStyle}>Username / Email</label>
                  <input
                    type="text"
                    disabled
                    value={email}
                    style={{ ...inputStyle, background: '#F8FAFC', color: '#64748B' }}
                  />
                </div>

                <div>
                  <label style={labelStyle}>{isEdit ? 'Update Temporary Password (Optional)' : 'Account Password *'}</label>
                  <input
                    type="password"
                    placeholder={isEdit ? 'Leave blank to keep existing password' : 'Enter password'}
                    value={password}
                    onChange={e => setPassword(e.target.value)}
                    style={inputStyle}
                  />
                  <div style={{ fontSize: '0.74rem', color: '#64748B', marginTop: '4px' }}>
                    An invitation with login instructions will be sent to the therapist's email.
                  </div>
                </div>

                <div>
                  <label style={labelStyle}>Account Status</label>
                  <select
                    value={accountStatus}
                    onChange={e => setAccountStatus(e.target.value)}
                    style={inputStyle}
                  >
                    <option value="Active">Active (Can receive bookings)</option>
                    <option value="On Leave">On Leave (Temporarily unavailable)</option>
                    <option value="Inactive">Inactive (Deactivated)</option>
                  </select>
                </div>
              </div>
            )}
          </div>
        </div>

        {/* Wizard Footer Controls */}
        <div style={footerStyle}>
          <button type="button" onClick={onClose} style={cancelBtnStyle}>
            Cancel
          </button>

          <div style={{ display: 'flex', gap: '10px' }}>
            {currentStep > 1 && (
              <button type="button" onClick={handlePrev} style={secondaryBtnStyle}>
                Previous
              </button>
            )}

            {currentStep < 5 ? (
              <button id="wizard-next-btn" type="button" onClick={handleNext} style={primaryBtnStyle}>
                Next →
              </button>
            ) : (
              <button
                type="button"
                onClick={handleSubmit}
                disabled={submitting}
                style={{ ...primaryBtnStyle, background: '#0F766E' }}
              >
                {submitting ? 'Saving...' : isEdit ? 'Update Therapist' : 'Create Therapist'}
              </button>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}

// Styles
const backdropStyle = {
  position: 'fixed',
  inset: 0,
  background: 'rgba(15, 23, 42, 0.55)',
  backdropFilter: 'blur(4px)',
  zIndex: 1200,
  display: 'flex',
  alignItems: 'center',
  justifyContent: 'center',
  padding: '16px'
};

const containerStyle = {
  background: '#FFFFFF',
  borderRadius: '20px',
  width: '100%',
  maxWidth: '860px',
  maxHeight: '90vh',
  display: 'flex',
  flexDirection: 'column',
  boxShadow: '0 25px 50px -12px rgba(0, 0, 0, 0.25)',
  overflow: 'hidden'
};

const headerStyle = {
  padding: '20px 28px',
  borderBottom: '1px solid #E2E8F0',
  display: 'flex',
  alignItems: 'center',
  justifyContent: 'space-between',
  background: '#FFFFFF'
};

const closeBtnStyle = {
  background: 'none',
  border: 'none',
  fontSize: '1.25rem',
  color: '#64748B',
  cursor: 'pointer',
  padding: '4px'
};

const bodyLayoutStyle = {
  display: 'flex',
  flex: 1,
  overflowY: 'auto'
};

const stepperSidebarStyle = {
  width: '240px',
  borderRight: '1px solid #E2E8F0',
  padding: '24px 16px',
  display: 'flex',
  flexDirection: 'column',
  gap: '8px',
  background: '#FAFAFA',
  flexShrink: 0
};

const formContentStyle = {
  flex: 1,
  padding: '28px',
  overflowY: 'auto'
};

const stepWrapStyle = {
  display: 'flex',
  flexDirection: 'column',
  gap: '16px'
};

const stepHeadingStyle = {
  margin: '0 0 12px 0',
  fontSize: '1.05rem',
  fontWeight: '800',
  color: '#0F172A'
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
  fontSize: '0.86rem',
  color: '#0F172A',
  background: '#FFFFFF',
  boxSizing: 'border-box'
};

const errorAlertStyle = {
  background: '#FEF2F2',
  color: '#B91C1C',
  padding: '12px 16px',
  borderRadius: '10px',
  fontSize: '0.84rem',
  marginBottom: '16px',
  border: '1px solid #FCA5A5'
};

const footerStyle = {
  padding: '18px 28px',
  borderTop: '1px solid #E2E8F0',
  background: '#F8FAFC',
  display: 'flex',
  alignItems: 'center',
  justifyContent: 'space-between'
};

const cancelBtnStyle = {
  padding: '10px 20px',
  borderRadius: '10px',
  border: '1px solid #CBD5E1',
  background: '#FFFFFF',
  color: '#475569',
  fontWeight: '600',
  fontSize: '0.86rem',
  cursor: 'pointer'
};

const secondaryBtnStyle = {
  padding: '10px 20px',
  borderRadius: '10px',
  border: '1px solid #CBD5E1',
  background: '#FFFFFF',
  color: '#334155',
  fontWeight: '700',
  fontSize: '0.86rem',
  cursor: 'pointer'
};

const primaryBtnStyle = {
  padding: '10px 24px',
  borderRadius: '10px',
  border: 'none',
  background: '#0D9488',
  color: '#FFFFFF',
  fontWeight: '700',
  fontSize: '0.86rem',
  cursor: 'pointer'
};
