/**
 * Reusable service to build tenant-scoped and branch-scoped database query filters
 */

const getPatientFilter = (user, additionalFilters = {}) => {
  if (!user) return { _id: null };

  if (user.role === 'SUPER_ADMIN') {
    return { ...additionalFilters };
  }

  if (user.role === 'CLINIC_ADMIN') {
    return { clinic: user.clinic, ...additionalFilters };
  }

  if (user.role === 'BRANCH_ADMIN' || user.role === 'RECEPTIONIST') {
    return {
      clinic: user.clinic,
      primaryBranch: user.branch,
      ...additionalFilters
    };
  }

  if (user.role === 'THERAPIST') {
    return {
      clinic: user.clinic,
      primaryBranch: user.branch,
      assignedTherapist: user.id,
      ...additionalFilters
    };
  }

  // Patients viewing own records
  if (user.role === 'PATIENT') {
    return { _id: user.id, ...additionalFilters };
  }

  return { _id: null };
};

const getAppointmentFilter = (user, additionalFilters = {}) => {
  if (!user) return { _id: null };

  if (user.role === 'SUPER_ADMIN') {
    return { ...additionalFilters };
  }

  if (user.role === 'CLINIC_ADMIN') {
    return { clinic: user.clinic, ...additionalFilters };
  }

  if (user.role === 'BRANCH_ADMIN' || user.role === 'RECEPTIONIST') {
    return {
      clinic: user.clinic,
      branch: user.branch,
      ...additionalFilters
    };
  }

  if (user.role === 'THERAPIST') {
    return {
      clinic: user.clinic,
      branch: user.branch,
      therapist: user.id,
      ...additionalFilters
    };
  }

  // Patients viewing own appointments
  if (user.role === 'PATIENT') {
    return { patient: user.id, ...additionalFilters };
  }

  return { _id: null };
};

const getStaffFilter = (user, additionalFilters = {}) => {
  if (!user) return { _id: null };

  if (user.role === 'SUPER_ADMIN') {
    return { ...additionalFilters };
  }

  if (user.role === 'CLINIC_ADMIN') {
    return {
      clinic: user.clinic,
      role: { $ne: 'SUPER_ADMIN' },
      ...additionalFilters
    };
  }

  if (user.role === 'BRANCH_ADMIN' || user.role === 'RECEPTIONIST' || user.role === 'THERAPIST') {
    return {
      clinic: user.clinic,
      branch: user.branch,
      role: { $ne: 'SUPER_ADMIN' },
      ...additionalFilters
    };
  }

  if (user.role === 'PATIENT') {
    return {
      clinic: user.clinic,
      branch: user.primaryBranch,
      role: 'THERAPIST',
      ...additionalFilters
    };
  }

  return { _id: null };
};

const getBillingFilter = (user, additionalFilters = {}) => {
  if (!user) return { _id: null };

  if (user.role === 'SUPER_ADMIN') {
    return { ...additionalFilters };
  }

  if (user.role === 'CLINIC_ADMIN') {
    return { clinic: user.clinic, ...additionalFilters };
  }

  if (user.role === 'BRANCH_ADMIN' || user.role === 'RECEPTIONIST') {
    // If the invoice schema has a branch field, use it, else default to clinic level
    const filter = { clinic: user.clinic, ...additionalFilters };
    if (user.branch) {
      filter.branch = user.branch;
    }
    return filter;
  }

  if (user.role === 'PATIENT') {
    return { patient: user.id, ...additionalFilters };
  }

  return { _id: null };
};

const getBranchFilter = (user, additionalFilters = {}) => {
  if (!user) return { _id: null };

  if (user.role === 'SUPER_ADMIN') {
    return { ...additionalFilters };
  }

  if (user.role === 'CLINIC_ADMIN') {
    return { clinic: user.clinic, ...additionalFilters };
  }

  if (user.role === 'BRANCH_ADMIN' || user.role === 'RECEPTIONIST' || user.role === 'THERAPIST') {
    return {
      clinic: user.clinic,
      _id: user.branch,
      ...additionalFilters
    };
  }

  return { _id: null };
};

const getServiceFilter = (user, additionalFilters = {}) => {
  if (!user) return { _id: null };

  if (user.role === 'SUPER_ADMIN') {
    return { ...additionalFilters };
  }

  if (user.role === 'CLINIC_ADMIN') {
    return { clinic: user.clinic, ...additionalFilters };
  }

  if (user.role === 'BRANCH_ADMIN' || user.role === 'RECEPTIONIST' || user.role === 'THERAPIST') {
    return {
      clinic: user.clinic,
      branch: user.branch,
      ...additionalFilters
    };
  }

  // Patients can query active services
  if (user.role === 'PATIENT') {
    return {
      status: 'Active',
      onlineBooking: true,
      ...additionalFilters
    };
  }

  return { clinic: user.clinic, ...additionalFilters };
};

module.exports = {
  getPatientFilter,
  getAppointmentFilter,
  getStaffFilter,
  getBillingFilter,
  getBranchFilter,
  getServiceFilter
};
