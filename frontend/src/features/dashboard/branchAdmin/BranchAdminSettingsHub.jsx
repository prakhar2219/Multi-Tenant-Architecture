import React, { useState, useEffect } from 'react';
import { useAppContext } from '../../../context/AppContext';
import BranchGeneralSettingsView from './BranchGeneralSettingsView';
import BranchOperatingHoursView from './BranchOperatingHoursView';
import BranchHolidaysView from './BranchHolidaysView';
import {
  BranchAppointmentSettingsView,
  BranchPaymentSettingsView
} from './BranchOtherSettingsViews';
import HolidayModal from './HolidayModal';
import { API_URL } from '../../../services/api';
import './BranchSettings.css';

// Direct API fetch helper using API_URL and auth token
const apiFetch = async (endpoint, options = {}) => {
  const token = localStorage.getItem('token');
  const headers = {
    'Content-Type': 'application/json',
    ...(token ? { Authorization: `Bearer ${token}` } : {}),
    ...(options.headers || {})
  };
  const cleanEndpoint = endpoint.startsWith('/') ? endpoint : `/${endpoint}`;
  const url = `${API_URL}${cleanEndpoint}`;
  const res = await fetch(url, { ...options, headers });
  return await res.json();
};

const TABS = [
  { key: 'general', label: 'General', icon: '⚙️' },
  { key: 'hours', label: 'Operating Hours', icon: '🕒' },
  { key: 'appointments', label: 'Appointment Settings', icon: '📅' },
  { key: 'payments', label: 'Payments', icon: '💳' },
  { key: 'holidays', label: 'Holidays', icon: '🗓️' }
];

const DEFAULT_HOLIDAYS = [
  { _id: 'hol-1', name: 'Republic Day', date: '2026-01-26', day: 'Mon', type: 'National Holiday' },
  { _id: 'hol-2', name: 'Holi Festival', date: '2026-03-04', day: 'Wed', type: 'Regional Holiday' },
  { _id: 'hol-3', name: 'Good Friday', date: '2026-04-03', day: 'Fri', type: 'National Holiday' },
  { _id: 'hol-4', name: 'Independence Day', date: '2026-08-15', day: 'Sat', type: 'National Holiday' },
  { _id: 'hol-5', name: 'Gandhi Jayanti', date: '2026-10-02', day: 'Fri', type: 'National Holiday' },
  { _id: 'hol-6', name: 'Diwali (Deepavali)', date: '2026-11-08', day: 'Sun', type: 'National Holiday' },
  { _id: 'hol-7', name: 'Christmas Day', date: '2026-12-25', day: 'Fri', type: 'National Holiday' }
];

export default function BranchAdminSettingsHub({ initialTab = 'general' }) {
  const { user, showToast, branches = [], selectedBranchId } = useAppContext();

  // Helper to map route key to tab key
  const mapRouteToTab = (routeKey) => {
    if (!routeKey) return 'general';
    if (routeKey.includes('hours')) return 'hours';
    if (routeKey.includes('holiday')) return 'holidays';
    if (routeKey.includes('appointment')) return 'appointments';
    if (routeKey.includes('payment')) return 'payments';
    return 'general';
  };

  const [activeTab, setActiveTab] = useState(() => mapRouteToTab(initialTab));
  const [branchData, setBranchData] = useState(null);
  const [scheduleData, setScheduleData] = useState([]);
  const [holidaysData, setHolidaysData] = useState(DEFAULT_HOLIDAYS);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);

  // Holiday Modal state
  const [holidayModalOpen, setHolidayModalOpen] = useState(false);
  const [editingHoliday, setEditingHoliday] = useState(null);

  const resolvedBranchId = user?.branch?._id || user?.branch || selectedBranchId || (branches[0]?._id);

  useEffect(() => {
    setActiveTab(mapRouteToTab(initialTab));
  }, [initialTab]);

  // Load branch data, operating hours, and holidays
  const loadData = async () => {
    if (!resolvedBranchId) return;
    setLoading(true);
    try {
      // 1. Fetch branch
      const bRes = await apiFetch(`/clinics/branches/${resolvedBranchId}`);
      if (bRes?.success && bRes.data) {
        setBranchData(bRes.data);
      }

      // 2. Fetch hours
      const hRes = await apiFetch(`/clinics/branches/${resolvedBranchId}/hours`);
      if (hRes?.success && Array.isArray(hRes.data) && hRes.data.length > 0) {
        setScheduleData(hRes.data);
      }

      // 3. Fetch holidays
      const holRes = await apiFetch(`/clinics/branches/${resolvedBranchId}/holidays`);
      if (holRes?.success && Array.isArray(holRes.data) && holRes.data.length > 0) {
        setHolidaysData(holRes.data);
      } else {
        setHolidaysData(DEFAULT_HOLIDAYS);
      }
    } catch (err) {
      console.error('Failed to load branch settings data:', err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadData();
  }, [resolvedBranchId]);

  // Save General details or Settings
  const handleSaveGeneral = async (updatedFields) => {
    if (!resolvedBranchId) return;
    setSaving(true);
    try {
      const res = await apiFetch(`/clinics/branches/${resolvedBranchId}`, {
        method: 'PUT',
        body: JSON.stringify(updatedFields)
      });
      if (res?.success && res.data) {
        setBranchData(res.data);
        if (showToast) showToast('Branch settings updated successfully!');
      } else {
        throw new Error(res?.error || 'Failed to update branch settings');
      }
    } catch (err) {
      alert(err.message || 'Error saving branch settings');
    } finally {
      setSaving(false);
    }
  };

  // Save Operating Hours schedule
  const handleSaveSchedule = async (newSchedule) => {
    if (!resolvedBranchId) return;
    setSaving(true);
    try {
      const res = await apiFetch(`/clinics/branches/${resolvedBranchId}/hours`, {
        method: 'PUT',
        body: JSON.stringify({ schedule: newSchedule })
      });
      if (res?.success && res.data) {
        setScheduleData(res.data);
        if (showToast) showToast('Operating hours updated successfully!');
      } else {
        throw new Error(res?.error || 'Failed to update operating hours');
      }
    } catch (err) {
      alert(err.message || 'Error saving operating hours');
    } finally {
      setSaving(false);
    }
  };

  // Holiday CRUD
  const handleSaveHoliday = async (holidayPayload) => {
    if (!resolvedBranchId) return;
    try {
      if (holidayPayload._id) {
        // Update
        const res = await apiFetch(`/clinics/branches/${resolvedBranchId}/holidays/${holidayPayload._id}`, {
          method: 'PUT',
          body: JSON.stringify(holidayPayload)
        });
        if (res?.success) {
          if (showToast) showToast('Holiday updated successfully!');
          loadData();
        }
      } else {
        // Create
        const res = await apiFetch(`/clinics/branches/${resolvedBranchId}/holidays`, {
          method: 'POST',
          body: JSON.stringify(holidayPayload)
        });
        if (res?.success) {
          if (showToast) showToast('Holiday added successfully!');
          loadData();
        }
      }
    } catch (err) {
      alert(err.message || 'Failed to save holiday');
    }
  };

  const handleDeleteHoliday = async (holidayId) => {
    if (!window.confirm('Are you sure you want to remove this holiday?')) return;
    try {
      const res = await apiFetch(`/clinics/branches/${resolvedBranchId}/holidays/${holidayId}`, {
        method: 'DELETE'
      });
      if (res?.success) {
        if (showToast) showToast('Holiday removed successfully!');
        loadData();
      }
    } catch (err) {
      alert(err.message || 'Failed to delete holiday');
    }
  };

  const openAddHoliday = () => {
    setEditingHoliday(null);
    setHolidayModalOpen(true);
  };

  const openEditHoliday = (holiday) => {
    setEditingHoliday(holiday);
    setHolidayModalOpen(true);
  };

  return (
    <div className="b-settings-container">
      {/* Header */}
      <div className="b-settings-header">
        <h1 className="b-settings-title">Branch Settings</h1>
        <p className="b-settings-subtitle">
          Manage your branch information, contact details and branding.
        </p>
      </div>

      {/* Secondary Top Navigation Bar (Matching Screenshot 2) */}
      <div className="b-top-nav-bar">
        {TABS.map(tab => (
          <button
            key={tab.key}
            type="button"
            className={`b-top-nav-btn ${activeTab === tab.key ? 'active' : ''}`}
            onClick={() => setActiveTab(tab.key)}
          >
            {tab.label}
          </button>
        ))}
      </div>

      {/* Main Settings Layout (Sidebar Tabs + Content Panel) */}
      <div className="b-settings-layout">
        {/* Left Sidebar Tab Navigation */}
        <aside className="b-tabs-sidebar">
          {TABS.map(tab => (
            <button
              key={tab.key}
              type="button"
              className={`b-tab-btn ${activeTab === tab.key ? 'active' : ''}`}
              onClick={() => setActiveTab(tab.key)}
            >
              <span className="b-tab-icon">{tab.icon}</span>
              <span>{tab.label}</span>
            </button>
          ))}
        </aside>

        {/* Content Area */}
        <main>
          {activeTab === 'general' && (
            <BranchGeneralSettingsView
              branch={branchData}
              onSave={handleSaveGeneral}
              saving={saving}
            />
          )}

          {activeTab === 'hours' && (
            <BranchOperatingHoursView
              schedule={scheduleData}
              onSaveSchedule={handleSaveSchedule}
              savingSchedule={saving}
              holidays={holidaysData}
              onAddHoliday={openAddHoliday}
              onEditHoliday={openEditHoliday}
              onDeleteHoliday={handleDeleteHoliday}
            />
          )}

          {activeTab === 'holidays' && (
            <BranchHolidaysView
              holidays={holidaysData}
              onAddHoliday={openAddHoliday}
              onEditHoliday={openEditHoliday}
              onDeleteHoliday={handleDeleteHoliday}
            />
          )}

          {activeTab === 'appointments' && (
            <BranchAppointmentSettingsView
              branch={branchData}
              onSave={handleSaveGeneral}
              saving={saving}
            />
          )}

          {activeTab === 'payments' && (
            <BranchPaymentSettingsView
              branch={branchData}
              onSave={handleSaveGeneral}
              saving={saving}
            />
          )}
        </main>
      </div>

      {/* Add / Edit Holiday Modal */}
      <HolidayModal
        isOpen={holidayModalOpen}
        initialHoliday={editingHoliday}
        onClose={() => {
          setHolidayModalOpen(false);
          setEditingHoliday(null);
        }}
        onSave={handleSaveHoliday}
      />
    </div>
  );
}
