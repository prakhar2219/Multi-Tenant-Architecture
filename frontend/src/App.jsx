import React from 'react';
import { AppProvider, useAppContext } from './context/AppContext';
import AuthLayout from './layouts/AuthLayout';
import DashboardLayout from './layouts/DashboardLayout';

import SuperAdminDashboard from './features/dashboard/SuperAdminDashboard';
import ClinicAdminDashboard from './features/dashboard/ClinicAdminDashboard';
import TherapistDashboard from './features/dashboard/TherapistDashboard';
import ReceptionistDashboard from './features/dashboard/ReceptionistDashboard';

function AppContent() {
  const { token, user } = useAppContext();

  if (!token || !user) {
    return <AuthLayout />;
  }

  // Switch dashboards based on user role
  const renderDashboard = () => {
    switch (user.role) {
      case 'SUPER_ADMIN':
        return <SuperAdminDashboard />;
      case 'CLINIC_ADMIN':
      case 'BRANCH_ADMIN':
        return <ClinicAdminDashboard />;
      case 'THERAPIST':
        return <TherapistDashboard />;
      case 'RECEPTIONIST':
        return <ReceptionistDashboard />;
      default:
        return (
          <div style={{ padding: '20px', color: 'var(--text-primary)' }}>
            <h3>Unauthorized Role</h3>
            <p>Your account is not authorized to access this panel.</p>
          </div>
        );
    }
  };

  return (
    <DashboardLayout>
      {renderDashboard()}
    </DashboardLayout>
  );
}

export default function App() {
  return (
    <AppProvider>
      <AppContent />
    </AppProvider>
  );
}
