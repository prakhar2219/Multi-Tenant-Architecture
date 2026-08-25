const permissions = {
  SUPER_ADMIN: [
    'clinic.read',
    'clinic.create',
    'clinic.update',
    'clinic.suspend',
    'branch.read',
    'branch.create',
    'branch.update',
    'user.read',
    'user.create',
    'user.update',
    'patient.read',
    'patient.update',
    'appointment.read',
    'appointment.update',
    'billing.read',
    'platform.access'
  ],
  CLINIC_ADMIN: [
    'clinic.read',
    'clinic.update',
    'branch.read',
    'branch.create',
    'branch.update',
    'branch.delete',
    'user.read',
    'user.create',
    'user.update',
    'user.delete',
    'patient.read',
    'patient.create',
    'patient.update',
    'appointment.read',
    'appointment.create',
    'appointment.update',
    'billing.read',
    'billing.update',
    'billing.pay',
    'clinic.access'
  ],
  BRANCH_ADMIN: [
    'branch.read',
    'user.read',
    'user.create',
    'user.update',
    'patient.read',
    'patient.create',
    'patient.update',
    'appointment.read',
    'appointment.create',
    'appointment.update',
    'billing.read',
    'billing.pay',
    'branch.access'
  ],
  THERAPIST: [
    'branch.read',
    'patient.read',
    'patient.create',
    'patient.update',
    'appointment.read',
    'appointment.create',
    'appointment.update',
    'progress.write',
    'therapist.access'
  ],
  RECEPTIONIST: [
    'branch.read',
    'patient.read',
    'patient.create',
    'patient.update',
    'appointment.read',
    'appointment.create',
    'appointment.update',
    'billing.read',
    'billing.update',
    'billing.pay',
    'user.read',
    'receptionist.access'
  ],
  PATIENT: [
    'patient.read',
    'patient.update',
    'appointment.read',
    'billing.pay',
    'user.read'
  ]
};

const hasPermission = (role, permission) => {
  if (!role || !permissions[role]) return false;
  return permissions[role].includes(permission);
};

module.exports = {
  permissions,
  hasPermission
};
