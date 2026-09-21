import React, { useState } from 'react';

export default function BranchAdminProfileView({
  user,
  handleUpdateProfile,
  setCurrentView,
  branches = []
}) {
  const [name, setName] = useState(user?.name || 'Rahul Sharma');
  const [email, setEmail] = useState(user?.email || 'rahul@apex.com');
  const [phone, setPhone] = useState(user?.phone || '+91 87654 32109');
  const [domain, setDomain] = useState(user?.domain || 'Lead Branch Operations Administrator');
  const [aboutMe, setAboutMe] = useState(user?.aboutMe || 'Overseeing clinic branch operations, staff scheduling, resource allocation, and patient care excellence at Varanasi center.');
  const [qualification, setQualification] = useState(user?.qualification || 'Healthcare Operations & Clinical Management (MHA)');
  const [licenseNumber, setLicenseNumber] = useState(user?.licenseNumber || 'Admin Suite 102 / Ext. 500');
  const [experience, setExperience] = useState(user?.experience || 'Full-Time (09:00 AM - 06:00 PM)');
  const [website, setWebsite] = useState(user?.website || 'https://carestack.com/varanasi');
  const [profilePic, setProfilePic] = useState(user?.profilePic || '');

  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [showPasswordModal, setShowPasswordModal] = useState(false);
  const [isSaving, setIsSaving] = useState(false);

  const handlePhotoUpload = (e) => {
    const file = e.target.files?.[0];
    if (file) {
      if (file.size > 2 * 1024 * 1024) {
        alert('File size exceeds 2MB limit.');
        return;
      }
      const reader = new FileReader();
      reader.onloadend = () => {
        setProfilePic(reader.result);
      };
      reader.readAsDataURL(file);
    }
  };

  const handleRemovePhoto = () => {
    setProfilePic('');
  };

  const handleSave = async (e) => {
    if (e) e.preventDefault();
    if (!name.trim()) {
      alert('Full Name is required.');
      return;
    }
    if (!email.trim()) {
      alert('Email is required.');
      return;
    }
    setIsSaving(true);
    try {
      if (handleUpdateProfile) {
        await handleUpdateProfile({
          name,
          email,
          phone,
          domain,
          aboutMe,
          qualification,
          licenseNumber,
          experience,
          website,
          profilePic
        });
      }
    } catch (err) {
      console.error('Failed to update profile:', err);
    } finally {
      setIsSaving(false);
    }
  };

  const handleSavePassword = async (e) => {
    e.preventDefault();
    if (password.length < 6) {
      alert('Password must be at least 6 characters.');
      return;
    }
    if (password !== confirmPassword) {
      alert('Passwords do not match.');
      return;
    }
    setIsSaving(true);
    try {
      if (handleUpdateProfile) {
        const result = await handleUpdateProfile({ password });
        if (result && result.success) {
          setPassword('');
          setConfirmPassword('');
          setShowPasswordModal(false);
        }
      }
    } catch (err) {
      console.error('Failed to change password:', err);
    } finally {
      setIsSaving(false);
    }
  };

  const clinicName = user?.clinic?.name || 'CareStack Apex Clinic Network';
  const branchName = user?.branch?.name || (typeof user?.branch === 'string' ? user?.branch : '') || 'Varanasi Branch (VAR-001)';

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '20px', maxWidth: '1200px', margin: '0 auto', color: '#0F172A' }}>

      {/* Header section */}
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '14px' }}>
        <div>
          <h2 style={{ fontSize: '1.6rem', fontWeight: '800', margin: 0, color: '#0F172A' }}>Branch Admin Profile</h2>
          <p style={{ color: '#64748B', fontSize: '0.9rem', margin: '4px 0 0 0' }}>
            Manage your administrator credentials, personal details and branch oversight info.
          </p>
        </div>
        <button 
          onClick={handleSave}
          disabled={isSaving}
          id="btn-save-ba-profile"
          style={{
            background: '#0D9488',
            color: '#FFFFFF',
            border: 'none',
            borderRadius: '8px',
            padding: '10px 22px',
            fontSize: '0.9rem',
            fontWeight: '700',
            cursor: isSaving ? 'not-allowed' : 'pointer',
            display: 'flex',
            alignItems: 'center',
            gap: '8px',
            boxShadow: '0 2px 4px rgba(13, 148, 136, 0.2)',
            transition: 'background 0.2s ease'
          }}
          onMouseEnter={(e) => { if (!isSaving) e.currentTarget.style.background = '#0F766E'; }}
          onMouseLeave={(e) => { if (!isSaving) e.currentTarget.style.background = '#0D9488'; }}
        >
          <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
            <path d="M19 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h11l5 5v11a2 2 0 0 1-2 2z"/>
            <polyline points="17 21 17 13 7 13 7 21"/>
            <polyline points="7 3 7 8 15 8"/>
          </svg>
          {isSaving ? 'Saving...' : 'Save Changes'}
        </button>
      </div>

      {/* 2-Column Content Grid */}
      <div style={{ display: 'grid', gridTemplateColumns: '2fr 1fr', gap: '24px', alignItems: 'start', marginTop: '6px' }}>
        
        {/* Left column - forms */}
        <div style={{ display: 'flex', flexDirection: 'column', gap: '20px' }}>
          
          {/* Card 1: Profile Picture */}
          <div style={{ background: '#FFFFFF', border: '1px solid #E2E8F0', borderRadius: '12px', padding: '24px', boxShadow: '0 1px 3px rgba(0,0,0,0.03)' }}>
            <h4 style={{ margin: '0 0 6px 0', fontSize: '1.05rem', fontWeight: '800', color: '#0F172A' }}>Administrator Photo</h4>
            <p style={{ color: '#64748B', fontSize: '0.85rem', margin: '0 0 20px 0' }}>
              Upload your administrator portrait for staff rosters and management directory.
            </p>
            
            <div style={{ display: 'flex', alignItems: 'center', gap: '24px' }}>
              <div style={{ position: 'relative', width: '110px', height: '110px' }}>
                {profilePic ? (
                  <img 
                    src={profilePic} 
                    alt="Profile Avatar" 
                    style={{ width: '110px', height: '110px', borderRadius: '50%', objectFit: 'cover', border: '2px solid #E2E8F0' }} 
                  />
                ) : (
                  <div style={{ width: '110px', height: '110px', borderRadius: '50%', background: 'rgba(13, 148, 136, 0.08)', color: '#0D9488', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: '2.5rem', fontWeight: '800', border: '2px dashed rgba(13, 148, 136, 0.35)' }}>
                    {name ? name[0].toUpperCase() : 'B'}
                  </div>
                )}
                <div style={{ position: 'absolute', bottom: '2px', right: '2px', width: '28px', height: '28px', borderRadius: '50%', background: '#0D9488', border: '2px solid #FFFFFF', display: 'flex', alignItems: 'center', justifyContent: 'center', boxShadow: '0 2px 4px rgba(0,0,0,0.1)' }}>
                  <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="#FFFFFF" strokeWidth="2.5">
                    <path d="M23 19a2 2 0 0 1-2 2H3a2 2 0 0 1-2-2V8a2 2 0 0 1 2-2h4l2-3h6l2 3h4a2 2 0 0 1 2 2z"/>
                    <circle cx="12" cy="13" r="4"/>
                  </svg>
                </div>
              </div>

              <div style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
                <div style={{ display: 'flex', gap: '12px', flexWrap: 'wrap' }}>
                  <label 
                    style={{
                      background: '#FFFFFF',
                      border: '1px solid #CBD5E1',
                      borderRadius: '8px',
                      padding: '8px 16px',
                      fontSize: '0.85rem',
                      fontWeight: '700',
                      color: '#0F172A',
                      cursor: 'pointer',
                      display: 'flex',
                      alignItems: 'center',
                      gap: '6px',
                      transition: 'all 0.15s ease'
                    }}
                    onMouseEnter={(e) => { e.currentTarget.style.borderColor = '#0D9488'; }}
                    onMouseLeave={(e) => { e.currentTarget.style.borderColor = '#CBD5E1'; }}
                  >
                    <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                      <path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4M17 8l-5-5-5 5M12 3v12"/>
                    </svg>
                    Upload New Photo
                    <input 
                      type="file" 
                      accept="image/*" 
                      onChange={handlePhotoUpload} 
                      style={{ display: 'none' }} 
                    />
                  </label>
                  {profilePic && (
                    <button 
                      type="button"
                      onClick={handleRemovePhoto}
                      style={{
                        background: '#FFFFFF',
                        border: '1px solid #FCA5A5',
                        borderRadius: '8px',
                        padding: '8px 16px',
                        fontSize: '0.85rem',
                        fontWeight: '700',
                        color: '#EF4444',
                        cursor: 'pointer',
                        display: 'flex',
                        alignItems: 'center',
                        gap: '6px'
                      }}
                    >
                      <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                        <polyline points="3 6 5 6 21 6"/>
                        <path d="M19 6v14a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V7m3 0V4a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2"/>
                      </svg>
                      Remove Photo
                    </button>
                  )}
                </div>
                <span style={{ fontSize: '0.78rem', color: '#94A3B8' }}>JPG, PNG or WEBP. Max file size 2MB.</span>
              </div>
            </div>
          </div>

          {/* Card 2: Personal Information */}
          <div style={{ background: '#FFFFFF', border: '1px solid #E2E8F0', borderRadius: '12px', padding: '24px', display: 'flex', flexDirection: 'column', gap: '16px', boxShadow: '0 1px 3px rgba(0,0,0,0.03)' }}>
            <div style={{ borderBottom: '1px solid #F1F5F9', paddingBottom: '12px' }}>
              <h4 style={{ margin: '0 0 4px 0', fontSize: '1.05rem', fontWeight: '800', color: '#0F172A' }}>Personal & Identity Details</h4>
              <p style={{ color: '#64748B', fontSize: '0.85rem', margin: 0 }}>Update your administrator name, direct contact, and bio.</p>
            </div>

            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))', gap: '16px' }}>
              <div style={{ display: 'flex', flexDirection: 'column', gap: '6px' }}>
                <label style={{ fontSize: '0.82rem', fontWeight: '700', color: '#475569' }}>Full Name *</label>
                <input 
                  type="text" 
                  value={name} 
                  onChange={(e) => setName(e.target.value)} 
                  placeholder="e.g. Rahul Sharma"
                  required
                  style={{ padding: '10px 12px', border: '1px solid #E2E8F0', borderRadius: '8px', fontSize: '0.85rem', color: '#0F172A', outline: 'none' }} 
                />
              </div>
              <div style={{ display: 'flex', flexDirection: 'column', gap: '6px' }}>
                <label style={{ fontSize: '0.82rem', fontWeight: '700', color: '#475569' }}>Official Email *</label>
                <input 
                  type="email" 
                  value={email} 
                  onChange={(e) => setEmail(e.target.value)} 
                  placeholder="e.g. rahul@apex.com"
                  required
                  style={{ padding: '10px 12px', border: '1px solid #E2E8F0', borderRadius: '8px', fontSize: '0.85rem', color: '#0F172A', outline: 'none' }} 
                />
              </div>
              <div style={{ display: 'flex', flexDirection: 'column', gap: '6px' }}>
                <label style={{ fontSize: '0.82rem', fontWeight: '700', color: '#475569' }}>Direct Phone *</label>
                <input 
                  type="text" 
                  value={phone} 
                  onChange={(e) => setPhone(e.target.value)} 
                  placeholder="e.g. +91 87654 32109"
                  required
                  style={{ padding: '10px 12px', border: '1px solid #E2E8F0', borderRadius: '8px', fontSize: '0.85rem', color: '#0F172A', outline: 'none' }} 
                />
              </div>
            </div>

            <div style={{ display: 'grid', gridTemplateColumns: '1fr 2fr', gap: '16px' }}>
              <div style={{ display: 'flex', flexDirection: 'column', gap: '6px' }}>
                <label style={{ fontSize: '0.82rem', fontWeight: '700', color: '#475569' }}>Administrator Title / Role *</label>
                <input 
                  type="text" 
                  value={domain} 
                  placeholder="e.g. Lead Branch Operations Administrator"
                  onChange={(e) => setDomain(e.target.value)} 
                  style={{ padding: '10px 12px', border: '1px solid #E2E8F0', borderRadius: '8px', fontSize: '0.85rem', color: '#0F172A', outline: 'none' }} 
                />
              </div>
              <div style={{ display: 'flex', flexDirection: 'column', gap: '6px' }}>
                <label style={{ display: 'flex', justifyContent: 'space-between', fontSize: '0.82rem', fontWeight: '700', color: '#475569' }}>
                  <span>About Administrator</span>
                  <span style={{ fontSize: '0.75rem', color: '#94A3B8', fontWeight: 'normal' }}>{aboutMe.length}/250</span>
                </label>
                <textarea 
                  value={aboutMe} 
                  maxLength={250}
                  onChange={(e) => setAboutMe(e.target.value)} 
                  placeholder="Overseeing clinic branch operations, staff scheduling, resource allocation, and patient care excellence..."
                  style={{ padding: '10px 12px', border: '1px solid #E2E8F0', borderRadius: '8px', fontSize: '0.85rem', color: '#0F172A', outline: 'none', height: '65px', resize: 'none' }} 
                />
              </div>
            </div>
          </div>

          {/* Card 3: Branch Administration & Facility Oversight */}
          <div style={{ background: '#FFFFFF', border: '1px solid #E2E8F0', borderRadius: '12px', padding: '24px', display: 'flex', flexDirection: 'column', gap: '16px', boxShadow: '0 1px 3px rgba(0,0,0,0.03)' }}>
            <div style={{ borderBottom: '1px solid #F1F5F9', paddingBottom: '12px' }}>
              <h4 style={{ margin: '0 0 4px 0', fontSize: '1.05rem', fontWeight: '800', color: '#0F172A' }}>Branch Administration & Facility Oversight</h4>
              <p style={{ color: '#64748B', fontSize: '0.85rem', margin: 0 }}>Configure administrative office location, work schedule, and branch assignment.</p>
            </div>

            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))', gap: '16px' }}>
              <div style={{ display: 'flex', flexDirection: 'column', gap: '6px' }}>
                <label style={{ fontSize: '0.82rem', fontWeight: '700', color: '#475569' }}>Management Qualification</label>
                <input 
                  type="text" 
                  value={qualification} 
                  placeholder="e.g. Healthcare Operations (MHA)"
                  onChange={(e) => setQualification(e.target.value)} 
                  style={{ padding: '10px 12px', border: '1px solid #E2E8F0', borderRadius: '8px', fontSize: '0.85rem', color: '#0F172A', outline: 'none' }} 
                />
              </div>
              <div style={{ display: 'flex', flexDirection: 'column', gap: '6px' }}>
                <label style={{ fontSize: '0.82rem', fontWeight: '700', color: '#475569' }}>Admin Office / Extension</label>
                <input 
                  type="text" 
                  value={licenseNumber} 
                  placeholder="e.g. Admin Suite 102 / Ext. 500"
                  onChange={(e) => setLicenseNumber(e.target.value)} 
                  style={{ padding: '10px 12px', border: '1px solid #E2E8F0', borderRadius: '8px', fontSize: '0.85rem', color: '#0F172A', outline: 'none' }} 
                />
              </div>
              <div style={{ display: 'flex', flexDirection: 'column', gap: '6px' }}>
                <label style={{ fontSize: '0.82rem', fontWeight: '700', color: '#475569' }}>Supervisory Hours / Shift</label>
                <select 
                  value={experience} 
                  onChange={(e) => setExperience(e.target.value)} 
                  style={{ padding: '10px 12px', border: '1px solid #E2E8F0', borderRadius: '8px', fontSize: '0.85rem', color: '#0F172A', outline: 'none', background: '#FFFFFF' }}
                >
                  <option value="Full-Time (09:00 AM - 06:00 PM)">Full-Time (09:00 AM - 06:00 PM)</option>
                  <option value="Early Shift (08:00 AM - 05:00 PM)">Early Shift (08:00 AM - 05:00 PM)</option>
                  <option value="Late Operations (10:00 AM - 07:00 PM)">Late Operations (10:00 AM - 07:00 PM)</option>
                  <option value="Flexible Oversight (Mon - Sat)">Flexible Oversight (Mon - Sat)</option>
                </select>
              </div>
            </div>

            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr 1fr', gap: '16px' }}>
              <div style={{ display: 'flex', flexDirection: 'column', gap: '6px' }}>
                <label style={{ fontSize: '0.82rem', fontWeight: '700', color: '#475569' }}>Clinic Network *</label>
                <input 
                  type="text" 
                  value={clinicName} 
                  disabled
                  style={{ padding: '10px 12px', border: '1px solid #E2E8F0', borderRadius: '8px', fontSize: '0.85rem', color: '#64748B', backgroundColor: '#F8FAFC', outline: 'none' }} 
                />
              </div>
              <div style={{ display: 'flex', flexDirection: 'column', gap: '6px' }}>
                <label style={{ fontSize: '0.82rem', fontWeight: '700', color: '#475569' }}>Governed Branch</label>
                <input 
                  type="text" 
                  value={branchName} 
                  disabled
                  style={{ padding: '10px 12px', border: '1px solid #E2E8F0', borderRadius: '8px', fontSize: '0.85rem', color: '#64748B', backgroundColor: '#F8FAFC', outline: 'none' }} 
                />
              </div>
              <div style={{ display: 'flex', flexDirection: 'column', gap: '6px' }}>
                <label style={{ fontSize: '0.82rem', fontWeight: '700', color: '#475569' }}>Branch Portal / Web</label>
                <input 
                  type="text" 
                  value={website} 
                  placeholder="https://carestack.com/varanasi"
                  onChange={(e) => setWebsite(e.target.value)} 
                  style={{ padding: '10px 12px', border: '1px solid #E2E8F0', borderRadius: '8px', fontSize: '0.85rem', color: '#0F172A', outline: 'none' }} 
                />
              </div>
            </div>
          </div>

          {/* Card 4: Change Password Card */}
          <div style={{ background: '#FFFFFF', border: '1px solid #E2E8F0', borderRadius: '12px', padding: '24px', display: 'flex', justifyContent: 'space-between', alignItems: 'center', boxShadow: '0 1px 3px rgba(0,0,0,0.03)' }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: '16px' }}>
              <div style={{ width: '42px', height: '42px', borderRadius: '10px', background: 'rgba(13, 148, 136, 0.08)', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="#0D9488" strokeWidth="2.5">
                  <rect x="3" y="11" width="18" height="11" rx="2" ry="2"/>
                  <path d="M7 11V7a5 5 0 0 1 10 0v4"/>
                </svg>
              </div>
              <div>
                <h4 style={{ margin: '0 0 4px 0', fontSize: '1rem', fontWeight: '800', color: '#0F172A' }}>Account Security</h4>
                <p style={{ color: '#64748B', fontSize: '0.85rem', margin: 0 }}>Update your administrator login password and access keys.</p>
              </div>
            </div>
            <button 
              type="button"
              id="btn-open-change-password"
              onClick={() => setShowPasswordModal(true)}
              style={{
                background: '#FFFFFF',
                border: '1px solid #0D9488',
                color: '#0D9488',
                borderRadius: '8px',
                padding: '9px 18px',
                fontSize: '0.85rem',
                fontWeight: '700',
                cursor: 'pointer',
                transition: 'all 0.15s ease'
              }}
              onMouseEnter={(e) => { e.currentTarget.style.background = 'rgba(13, 148, 136, 0.05)'; }}
              onMouseLeave={(e) => { e.currentTarget.style.background = '#FFFFFF'; }}
            >
              Change Password
            </button>
          </div>

        </div>

        {/* Right column - preview card */}
        <div style={{ background: '#FFFFFF', border: '1px solid #E2E8F0', borderRadius: '12px', padding: '22px', display: 'flex', flexDirection: 'column', gap: '20px', minWidth: '320px', boxShadow: '0 1px 3px rgba(0,0,0,0.03)', position: 'sticky', top: '20px' }}>
          <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', borderBottom: '1px solid #F1F5F9', paddingBottom: '12px' }}>
            <h4 style={{ margin: 0, fontSize: '0.98rem', fontWeight: '800', color: '#0F172A' }}>Administrator Profile Preview</h4>
            <span style={{ fontSize: '0.72rem', background: '#F1F5F9', color: '#64748B', padding: '3px 8px', borderRadius: '12px', fontWeight: '700' }}>
              LIVE
            </span>
          </div>
          
          <div style={{ background: 'linear-gradient(180deg, rgba(248, 250, 252, 0.8) 0%, rgba(241, 245, 249, 0.5) 100%)', border: '1px solid #E2E8F0', borderRadius: '12px', padding: '22px', display: 'flex', flexDirection: 'column', alignItems: 'center', textAlign: 'center' }}>
            {profilePic ? (
              <img 
                src={profilePic} 
                alt="Profile Preview" 
                style={{ width: '96px', height: '96px', borderRadius: '50%', objectFit: 'cover', border: '3px solid #FFFFFF', boxShadow: '0 4px 12px rgba(0,0,0,0.08)', marginBottom: '14px' }} 
              />
            ) : (
              <div style={{ width: '96px', height: '96px', borderRadius: '50%', background: 'rgba(13, 148, 136, 0.08)', color: '#0D9488', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: '2.2rem', fontWeight: '800', border: '3px solid #FFFFFF', boxShadow: '0 4px 12px rgba(0,0,0,0.08)', marginBottom: '14px' }}>
                {name ? name[0].toUpperCase() : 'B'}
              </div>
            )}

            <h3 style={{ fontSize: '1.2rem', fontWeight: '800', margin: '0 0 4px 0', color: '#0F172A' }}>
              {name || 'Branch Admin'}
            </h3>
            
            <div style={{ display: 'flex', alignItems: 'center', gap: '6px', marginBottom: '8px' }}>
              <span style={{ 
                background: '#E6F4F2', 
                color: '#0F766E', 
                fontSize: '0.75rem', 
                fontWeight: '800', 
                textTransform: 'uppercase', 
                letterSpacing: '0.05em',
                padding: '3px 10px',
                borderRadius: '12px'
              }}>
                BRANCH ADMIN
              </span>
            </div>

            <p style={{ color: '#0D9488', fontSize: '0.85rem', fontWeight: '700', margin: '0 0 6px 0' }}>
              {domain || 'Lead Branch Operations Administrator'}
            </p>

            {aboutMe && (
              <p style={{ color: '#64748B', fontSize: '0.78rem', margin: '4px 0 0 0', lineHeight: 1.4, maxWidth: '260px', fontStyle: 'italic' }}>
                "{aboutMe}"
              </p>
            )}
          </div>

          <div style={{ display: 'flex', flexDirection: 'column', gap: '12px', padding: '0 4px' }}>
            <div style={{ display: 'flex', alignItems: 'center', fontSize: '0.84rem', color: '#475569' }}>
              <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="#0D9488" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" style={{ marginRight: '12px', flexShrink: 0 }}>
                <path d="M4 4h16c1.1 0 2 .9 2 2v12c0 1.1-.9 2-2 2H4c-1.1 0-2-.9-2-2V6c0-1.1.9-2 2-2z"/>
                <polyline points="22,6 12,13 2,6"/>
              </svg>
              <span style={{ overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>{email || 'rahul@apex.com'}</span>
            </div>

            <div style={{ display: 'flex', alignItems: 'center', fontSize: '0.84rem', color: '#475569' }}>
              <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="#0D9488" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" style={{ marginRight: '12px', flexShrink: 0 }}>
                <path d="M22 16.92v3a2 2 0 0 1-2.18 2 19.79 19.79 0 0 1-8.63-3.07 19.5 19.5 0 0 1-6-6 19.79 19.79 0 0 1-3.07-8.67A2 2 0 0 1 4.11 2h3a2 2 0 0 1 2 1.72 12.84 12.84 0 0 0 .7 2.81 2 2 0 0 1-.45 2.11L8.09 9.91a16 16 0 0 0 6 6l1.27-1.27a2 2 0 0 1 2.11-.45 12.84 12.84 0 0 0 2.81.7A2 2 0 0 1 22 16.92z"/>
              </svg>
              <span>{phone || '+91 87654 32109'}</span>
            </div>

            <div style={{ display: 'flex', alignItems: 'center', fontSize: '0.84rem', color: '#475569' }}>
              <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="#0D9488" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" style={{ marginRight: '12px', flexShrink: 0 }}>
                <rect x="2" y="3" width="20" height="14" rx="2" ry="2"/>
                <line x1="8" y1="21" x2="16" y2="21"/>
                <line x1="12" y1="17" x2="12" y2="21"/>
              </svg>
              <span>{licenseNumber || 'Admin Suite 102 / Ext. 500'}</span>
            </div>

            <div style={{ display: 'flex', alignItems: 'center', fontSize: '0.84rem', color: '#475569' }}>
              <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="#0D9488" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" style={{ marginRight: '12px', flexShrink: 0 }}>
                <circle cx="12" cy="12" r="10"/>
                <polyline points="12 6 12 12 16 14"/>
              </svg>
              <span style={{ fontSize: '0.8rem', fontWeight: '600', color: '#0F766E' }}>{experience}</span>
            </div>

            <div style={{ display: 'flex', alignItems: 'center', fontSize: '0.84rem', color: '#475569' }}>
              <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="#0D9488" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" style={{ marginRight: '12px', flexShrink: 0 }}>
                <path d="M3 21h18"/>
                <path d="M5 21V5a2 2 0 0 1 2-2h10a2 2 0 0 1 2 2v16"/>
                <path d="M9 9h1"/>
                <path d="M9 13h1"/>
                <path d="M9 17h1"/>
                <path d="M14 9h1"/>
                <path d="M14 13h1"/>
                <path d="M14 17h1"/>
              </svg>
              <span>{clinicName}</span>
            </div>

            <div style={{ display: 'flex', alignItems: 'center', fontSize: '0.84rem', color: '#475569' }}>
              <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="#0D9488" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" style={{ marginRight: '12px', flexShrink: 0 }}>
                <path d="M21 10c0 7-9 13-9 13s-9-6-9-13a9 9 0 0 1 18 0z"/>
                <circle cx="12" cy="10" r="3"/>
              </svg>
              <span>{branchName}</span>
            </div>

            {website && (
              <div style={{ display: 'flex', alignItems: 'center', fontSize: '0.84rem', color: '#475569' }}>
                <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="#0D9488" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" style={{ marginRight: '12px', flexShrink: 0 }}>
                  <circle cx="12" cy="12" r="10"/>
                  <line x1="2" y1="12" x2="22" y2="12"/>
                  <path d="M12 2a15.3 15.3 0 0 1 4 10 15.3 15.3 0 0 1-4 10 15.3 15.3 0 0 1-4-10 15.3 15.3 0 0 1 4-10z"/>
                </svg>
                <span style={{ overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>{website}</span>
              </div>
            )}
          </div>

          <div style={{ borderTop: '1px solid #F1F5F9', paddingTop: '14px', marginTop: '4px' }}>
            <span style={{ fontSize: '0.75rem', color: '#94A3B8', display: 'block', textAlign: 'center', fontStyle: 'italic' }}>
              This is how your branch administrator profile appears across the clinic network.
            </span>
          </div>
        </div>

      </div>

      {/* Change Password Dialog Modal */}
      {showPasswordModal && (
        <div style={{
          position: 'fixed',
          top: 0,
          left: 0,
          right: 0,
          bottom: 0,
          background: 'rgba(15, 23, 42, 0.45)',
          backdropFilter: 'blur(4px)',
          display: 'flex',
          justifyContent: 'center',
          alignItems: 'center',
          zIndex: 1000
        }}>
          <div style={{
            background: '#FFFFFF',
            padding: '28px',
            borderRadius: '14px',
            width: '420px',
            maxWidth: '90vw',
            display: 'flex',
            flexDirection: 'column',
            gap: '18px',
            boxShadow: '0 20px 25px -5px rgba(0, 0, 0, 0.1), 0 10px 10px -5px rgba(0, 0, 0, 0.04)'
          }}>
            <div>
              <h3 style={{ margin: '0 0 4px 0', fontSize: '1.2rem', fontWeight: '800', color: '#0F172A' }}>Change Password</h3>
              <p style={{ color: '#64748B', fontSize: '0.85rem', margin: 0 }}>Update your administrator account password.</p>
            </div>
            
            <form onSubmit={handleSavePassword} style={{ display: 'flex', flexDirection: 'column', gap: '14px' }}>
              <div style={{ display: 'flex', flexDirection: 'column', gap: '6px' }}>
                <label style={{ fontSize: '0.8rem', fontWeight: '700', color: '#475569' }}>New Password</label>
                <input 
                  type="password" 
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="Minimum 6 characters"
                  required
                  style={{ padding: '10px 12px', border: '1px solid #E2E8F0', borderRadius: '8px', fontSize: '0.85rem', outline: 'none' }} 
                />
              </div>

              <div style={{ display: 'flex', flexDirection: 'column', gap: '6px' }}>
                <label style={{ fontSize: '0.8rem', fontWeight: '700', color: '#475569' }}>Confirm New Password</label>
                <input 
                  type="password" 
                  value={confirmPassword}
                  onChange={(e) => setConfirmPassword(e.target.value)}
                  placeholder="Repeat new password"
                  required
                  style={{ padding: '10px 12px', border: '1px solid #E2E8F0', borderRadius: '8px', fontSize: '0.85rem', outline: 'none' }} 
                />
              </div>

              <div style={{ display: 'flex', gap: '12px', marginTop: '8px' }}>
                <button 
                  type="button" 
                  onClick={() => setShowPasswordModal(false)}
                  style={{
                    flex: 1,
                    background: '#FFFFFF',
                    border: '1px solid #E2E8F0',
                    borderRadius: '8px',
                    padding: '10px',
                    fontSize: '0.85rem',
                    fontWeight: '700',
                    color: '#64748B',
                    cursor: 'pointer'
                  }}
                >
                  Cancel
                </button>
                <button 
                  type="submit"
                  disabled={isSaving}
                  style={{
                    flex: 1,
                    background: '#0D9488',
                    border: 'none',
                    borderRadius: '8px',
                    padding: '10px',
                    fontSize: '0.85rem',
                    fontWeight: '700',
                    color: '#FFFFFF',
                    cursor: isSaving ? 'not-allowed' : 'pointer'
                  }}
                >
                  {isSaving ? 'Updating...' : 'Update Password'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

    </div>
  );
}
