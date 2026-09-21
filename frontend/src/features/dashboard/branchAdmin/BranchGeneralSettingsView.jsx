import React, { useState, useEffect, useRef } from 'react';

export default function BranchGeneralSettingsView({
  branch,
  onSave,
  saving
}) {
  const [formData, setFormData] = useState({
    name: branch?.name || 'Varanasi Branch',
    code: branch?.code || 'VAR-001',
    email: branch?.email || 'varanasi@carestack.com',
    phone: (branch?.phone ? branch.phone.replace(/^\+91\s*/, '') : '87654 32109'),
    address: (typeof branch?.address === 'object' && branch?.address !== null
      ? `${branch.address.line1 || ''}, ${branch.address.city || ''}, ${branch.address.state || ''} ${branch.address.postalCode || ''}`.trim()
      : (branch?.address || '123, Civil Lines, Varanasi\nUttar Pradesh - 221001')),
    website: branch?.website || 'https://carestack.com',
    description: branch?.description || 'A modern physiotherapy and rehabilitation centre focused on personalized care and faster recovery.',
    logo: branch?.logo || '/sidebar_logo.png',
    coverImage: branch?.coverImage || 'https://images.unsplash.com/photo-1629909613654-28e377c37b09?auto=format&fit=crop&w=1200&q=80'
  });

  const logoInputRef = useRef(null);
  const coverInputRef = useRef(null);

  useEffect(() => {
    if (branch) {
      let rawPhone = branch.phone || '';
      let cleanPhone = rawPhone.replace(/^\+91\s*/, '');
      let addr = typeof branch.address === 'object' && branch.address !== null
        ? `${branch.address.line1 || ''}, ${branch.address.city || ''}, ${branch.address.state || ''} ${branch.address.postalCode || ''}`.trim()
        : (branch.address || '123, Civil Lines, Varanasi\nUttar Pradesh - 221001');

      setFormData({
        name: branch.name || 'Varanasi Branch',
        code: branch.code || 'VAR-001',
        email: branch.email || 'varanasi@carestack.com',
        phone: cleanPhone || '87654 32109',
        address: addr,
        website: branch.website || 'https://carestack.com',
        description: branch.description || 'A modern physiotherapy and rehabilitation centre focused on personalized care and faster recovery.',
        logo: branch.logo || '/sidebar_logo.png',
        coverImage: branch.coverImage || 'https://images.unsplash.com/photo-1629909613654-28e377c37b09?auto=format&fit=crop&w=1200&q=80'
      });
    }
  }, [branch]);

  const handleChange = (field, val) => {
    setFormData(prev => ({ ...prev, [field]: val }));
  };

  const handleLogoUpload = (e) => {
    const file = e.target.files?.[0];
    if (file) {
      const reader = new FileReader();
      reader.onload = () => {
        setFormData(prev => ({ ...prev, logo: reader.result }));
      };
      reader.readAsDataURL(file);
    }
  };

  const handleCoverUpload = (e) => {
    const file = e.target.files?.[0];
    if (file) {
      const reader = new FileReader();
      reader.onload = () => {
        setFormData(prev => ({ ...prev, coverImage: reader.result }));
      };
      reader.readAsDataURL(file);
    }
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    const fullPhone = formData.phone.startsWith('+91') ? formData.phone : `+91 ${formData.phone.trim()}`;
    onSave({
      ...formData,
      phone: fullPhone
    });
  };

  return (
    <div className="b-content-panel">
      <div className="b-section-header">
        <h2 className="b-section-title">General Information</h2>
        <p className="b-section-subtitle">Update your branch details and branding.</p>
      </div>

      <form onSubmit={handleSubmit}>
        <div className="b-general-grid">
          {/* Left Form Fields */}
          <div>
            <div className="b-form-group">
              <label className="b-form-label">
                Branch Name <span className="req">*</span>
              </label>
              <input
                type="text"
                className="b-form-input"
                value={formData.name}
                onChange={(e) => handleChange('name', e.target.value)}
                required
              />
            </div>

            <div className="b-form-group">
              <label className="b-form-label">Branch Code</label>
              <input
                type="text"
                className="b-form-input"
                value={formData.code}
                onChange={(e) => handleChange('code', e.target.value)}
                placeholder="e.g. VAR-001"
              />
            </div>

            <div className="b-form-group">
              <label className="b-form-label">
                Email <span className="req">*</span>
              </label>
              <input
                type="email"
                className="b-form-input"
                value={formData.email}
                onChange={(e) => handleChange('email', e.target.value)}
                required
              />
            </div>

            <div className="b-form-group">
              <label className="b-form-label">
                Phone <span className="req">*</span>
              </label>
              <div className="b-phone-wrapper">
                <div className="b-country-select">
                  <span>🇮🇳</span>
                  <span>+91</span>
                  <span style={{ fontSize: '0.7rem', color: '#64748B' }}>▼</span>
                </div>
                <input
                  type="text"
                  className="b-form-input"
                  value={formData.phone}
                  onChange={(e) => handleChange('phone', e.target.value)}
                  placeholder="87654 32109"
                  required
                />
              </div>
            </div>

            <div className="b-form-group">
              <label className="b-form-label">
                Address <span className="req">*</span>
              </label>
              <textarea
                className="b-form-input b-form-textarea"
                rows="3"
                value={formData.address}
                onChange={(e) => handleChange('address', e.target.value)}
                required
              />
            </div>

            <div className="b-form-group">
              <label className="b-form-label">Website (Optional)</label>
              <input
                type="text"
                className="b-form-input"
                value={formData.website}
                onChange={(e) => handleChange('website', e.target.value)}
                placeholder="https://carestack.com"
              />
            </div>

            <div className="b-form-group">
              <label className="b-form-label">Branch Description (Optional)</label>
              <textarea
                className="b-form-input b-form-textarea"
                rows="3"
                value={formData.description}
                onChange={(e) => handleChange('description', e.target.value)}
                placeholder="A modern physiotherapy and rehabilitation centre focused on personalized care and faster recovery."
              />
            </div>
          </div>

          {/* Right Column: Logo & Cover Image */}
          <div className="b-media-section">
            <div>
              <label className="b-form-label">Branch Logo</label>
              <div className="b-media-card">
                <div className="b-logo-preview-box">
                  {formData.logo ? (
                    <img
                      src={formData.logo}
                      alt="Branch Logo"
                      style={{ maxHeight: '75px', maxWidth: '85%', objectFit: 'contain' }}
                    />
                  ) : (
                    <span style={{ fontSize: '0.82rem', color: '#94A3B8' }}>No Logo Uploaded</span>
                  )}
                </div>
                <input
                  type="file"
                  ref={logoInputRef}
                  style={{ display: 'none' }}
                  accept="image/png, image/jpeg, image/jpg"
                  onChange={handleLogoUpload}
                />
                <button
                  type="button"
                  className="b-btn-change-media"
                  onClick={() => logoInputRef.current?.click()}
                >
                  Change Logo
                </button>
                <span className="b-media-hint">PNG, JPG (Max 2MB)</span>
              </div>
            </div>

            <div>
              <label className="b-form-label">Branch Cover Image (Optional)</label>
              <div className="b-media-card">
                <div className="b-cover-preview-box">
                  {formData.coverImage ? (
                    <img
                      src={formData.coverImage}
                      alt="Branch Cover"
                      className="b-cover-preview-img"
                    />
                  ) : (
                    <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', height: '100%', color: '#94A3B8', fontSize: '0.82rem' }}>
                      No Cover Image
                    </div>
                  )}
                </div>
                <input
                  type="file"
                  ref={coverInputRef}
                  style={{ display: 'none' }}
                  accept="image/png, image/jpeg, image/jpg"
                  onChange={handleCoverUpload}
                />
                <button
                  type="button"
                  className="b-btn-change-media"
                  onClick={() => coverInputRef.current?.click()}
                >
                  Change Image
                </button>
                <span className="b-media-hint">JPG, PNG (Max 5MB)</span>
              </div>
            </div>
          </div>
        </div>

        {/* Footer Actions */}
        <div style={{ display: 'flex', justifyContent: 'flex-end', marginTop: '28px', paddingTop: '20px', borderTop: '1px solid #F1F5F9' }}>
          <button
            type="submit"
            className="b-btn-primary"
            disabled={saving}
            style={{ padding: '12px 28px', fontSize: '0.95rem' }}
          >
            {saving ? 'Saving Changes...' : 'Save Changes'}
          </button>
        </div>
      </form>
    </div>
  );
}
