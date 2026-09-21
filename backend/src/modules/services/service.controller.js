const Service = require('../../models/Service');
const TherapistService = require('../../models/TherapistService');
const User = require('../../models/User');
const Appointment = require('../../models/Appointment');
const scopeService = require('../../services/scope.service');

// @desc    Get all services for the current branch/clinic
// @route   GET /api/v1/services
exports.getServices = async (req, res, next) => {
  try {
    const { category, status, search, onlineBooking } = req.query;

    const baseFilter = scopeService.getServiceFilter(req.user);
    const queryFilter = { ...baseFilter };

    if (category && category !== 'All' && category !== 'All Categories') {
      queryFilter.category = category;
    }

    if (status && status !== 'All' && status !== 'All Status') {
      queryFilter.status = status;
    }

    if (onlineBooking !== undefined && onlineBooking !== '') {
      queryFilter.onlineBooking = onlineBooking === 'true';
    }

    if (search && search.trim() !== '') {
      const searchRegex = new RegExp(search.trim(), 'i');
      queryFilter.$or = [
        { name: searchRegex },
        { category: searchRegex },
        { description: searchRegex }
      ];
    }

    const services = await Service.find(queryFilter).sort({ createdAt: -1 });

    // Calculate branch KPI statistics (across all services in this branch)
    const kpiFilter = { ...baseFilter };
    delete kpiFilter.category;
    delete kpiFilter.status;
    delete kpiFilter.onlineBooking;
    delete kpiFilter.$or;

    const allBranchServices = await Service.find(kpiFilter);
    const totalServices = allBranchServices.length;
    const activeServices = allBranchServices.filter(s => s.status === 'Active').length;
    const inactiveServices = allBranchServices.filter(s => s.status === 'Inactive').length;
    const comingSoonServices = allBranchServices.filter(s => s.status === 'Coming Soon').length;

    // Fetch therapist counts for each service
    const serviceIds = services.map(s => s._id);
    const therapistCounts = await TherapistService.aggregate([
      { $match: { service: { $in: serviceIds }, status: 'Active' } },
      { $group: { _id: '$service', count: { $sum: 1 } } }
    ]);

    const countMap = {};
    therapistCounts.forEach(tc => {
      countMap[String(tc._id)] = tc.count;
    });

    const enrichedServices = services.map(s => {
      const sObj = s.toObject();
      sObj.therapistCount = countMap[String(s._id)] || 0;
      return sObj;
    });

    res.status(200).json({
      success: true,
      data: enrichedServices,
      kpis: {
        totalServices,
        activeServices,
        inactiveServices,
        comingSoonServices
      }
    });
  } catch (err) {
    next(err);
  }
};

// @desc    Get single service by ID with therapists and appointments
// @route   GET /api/v1/services/:id
exports.getServiceById = async (req, res, next) => {
  try {
    const filter = scopeService.getServiceFilter(req.user, { _id: req.params.id });
    const service = await Service.findOne(filter);

    if (!service) {
      return res.status(404).json({ success: false, error: 'Service not found' });
    }

    // Get assigned therapists with user details
    const assignedTherapistServices = await TherapistService.find({
      service: service._id
    }).populate('therapist', 'name email phone specialization therapistStatus appointmentFee avatar branch');

    // Get recent appointments booked for this service in this branch
    const appointments = await Appointment.find({
      branch: service.branch,
      $or: [
        { service: service.name },
        { service: new RegExp(service.name, 'i') }
      ]
    })
      .populate('patient', 'name email phone')
      .populate('therapist', 'name specialization')
      .sort({ date: -1 })
      .limit(20);

    res.status(200).json({
      success: true,
      data: service,
      assignedTherapists: assignedTherapistServices,
      appointments
    });
  } catch (err) {
    next(err);
  }
};

// @desc    Create a new service
// @route   POST /api/v1/services
exports.createService = async (req, res, next) => {
  try {
    const {
      name,
      category,
      description,
      image,
      duration,
      basePrice,
      defaultTherapistFee,
      tax,
      onlineBooking,
      status,
      assignedTherapistIds
    } = req.body;

    if (!name) {
      return res.status(400).json({ success: false, error: 'Service name is required' });
    }

    const branch = req.user.branch || req.body.branch;
    if (!branch) {
      return res.status(400).json({ success: false, error: 'Branch is required' });
    }

    const service = await Service.create({
      clinic: req.user.clinic,
      branch,
      name: name.trim(),
      category: category || 'Physiotherapy',
      description: description || '',
      image: image || '',
      duration: Number(duration) || 60,
      basePrice: Number(basePrice) || 1000,
      defaultTherapistFee: defaultTherapistFee !== undefined && defaultTherapistFee !== '' ? Number(defaultTherapistFee) : (Number(basePrice) || 1000),
      tax: tax || '5% GST',
      onlineBooking: onlineBooking !== undefined ? Boolean(onlineBooking) : true,
      status: status || 'Active',
      activityLog: [
        {
          action: 'Service Created',
          performedBy: req.user._id,
          performedByName: req.user.name || 'Admin',
          date: new Date(),
          details: `Created service "${name}" with base price ₹${basePrice || 1000} and duration ${duration || 60} min.`
        }
      ]
    });

    // Optionally assign initial therapists if provided
    if (Array.isArray(assignedTherapistIds) && assignedTherapistIds.length > 0) {
      const mappings = assignedTherapistIds.map(tId => ({
        clinic: req.user.clinic,
        branch,
        service: service._id,
        therapist: tId,
        customFee: service.defaultTherapistFee || service.basePrice,
        useDefaultFee: true,
        status: 'Active'
      }));
      await TherapistService.insertMany(mappings);
    }

    res.status(201).json({
      success: true,
      data: service
    });
  } catch (err) {
    next(err);
  }
};

// @desc    Update service
// @route   PUT /api/v1/services/:id
exports.updateService = async (req, res, next) => {
  try {
    const filter = scopeService.getServiceFilter(req.user, { _id: req.params.id });
    const service = await Service.findOne(filter);

    if (!service) {
      return res.status(404).json({ success: false, error: 'Service not found' });
    }

    const {
      name,
      category,
      description,
      image,
      duration,
      basePrice,
      defaultTherapistFee,
      tax,
      onlineBooking,
      status
    } = req.body;

    const changes = [];
    if (name && name !== service.name) {
      changes.push(`Name changed from "${service.name}" to "${name}"`);
      service.name = name.trim();
    }
    if (category && category !== service.category) {
      changes.push(`Category changed to "${category}"`);
      service.category = category;
    }
    if (description !== undefined) service.description = description;
    if (image !== undefined) service.image = image;
    if (duration !== undefined && Number(duration) !== service.duration) {
      changes.push(`Duration updated from ${service.duration}m to ${duration}m`);
      service.duration = Number(duration);
    }
    if (basePrice !== undefined && Number(basePrice) !== service.basePrice) {
      changes.push(`Base price updated from ₹${service.basePrice} to ₹${basePrice}`);
      service.basePrice = Number(basePrice);
    }
    if (defaultTherapistFee !== undefined) service.defaultTherapistFee = Number(defaultTherapistFee);
    if (tax !== undefined) service.tax = tax;
    if (onlineBooking !== undefined) {
      if (Boolean(onlineBooking) !== service.onlineBooking) {
        changes.push(`Online booking ${onlineBooking ? 'enabled' : 'disabled'}`);
      }
      service.onlineBooking = Boolean(onlineBooking);
    }
    if (status && status !== service.status) {
      changes.push(`Status changed from ${service.status} to ${status}`);
      service.status = status;
    }

    if (changes.length > 0) {
      service.activityLog.push({
        action: 'Service Updated',
        performedBy: req.user._id,
        performedByName: req.user.name || 'Admin',
        date: new Date(),
        details: changes.join('; ')
      });
    }

    await service.save();

    res.status(200).json({
      success: true,
      data: service
    });
  } catch (err) {
    next(err);
  }
};

// @desc    Deactivate / Delete service
// @route   DELETE /api/v1/services/:id
exports.deleteService = async (req, res, next) => {
  try {
    const filter = scopeService.getServiceFilter(req.user, { _id: req.params.id });
    const service = await Service.findOne(filter);

    if (!service) {
      return res.status(404).json({ success: false, error: 'Service not found' });
    }

    service.status = 'Inactive';
    service.activityLog.push({
      action: 'Service Deactivated',
      performedBy: req.user._id,
      performedByName: req.user.name || 'Admin',
      date: new Date(),
      details: 'Service marked as Inactive'
    });
    await service.save();

    res.status(200).json({
      success: true,
      message: 'Service marked as inactive'
    });
  } catch (err) {
    next(err);
  }
};

// @desc    Get assigned and available branch therapists for a service
// @route   GET /api/v1/services/:id/therapists
exports.getServiceTherapists = async (req, res, next) => {
  try {
    const filter = scopeService.getServiceFilter(req.user, { _id: req.params.id });
    const service = await Service.findOne(filter);

    if (!service) {
      return res.status(404).json({ success: false, error: 'Service not found' });
    }

    // 1. Assigned therapists
    const assigned = await TherapistService.find({
      service: service._id
    }).populate('therapist', 'name email phone specialization therapistStatus appointmentFee avatar branch');

    const assignedTherapistIds = assigned
      .filter(a => a.therapist)
      .map(a => String(a.therapist._id));

    // 2. Available branch therapists not yet assigned
    const branchTherapists = await User.find({
      clinic: req.user.clinic,
      branch: service.branch,
      role: 'THERAPIST',
      _id: { $nin: assignedTherapistIds }
    }).select('name email phone specialization therapistStatus appointmentFee avatar');

    res.status(200).json({
      success: true,
      data: {
        service: {
          _id: service._id,
          name: service.name,
          duration: service.duration,
          basePrice: service.basePrice
        },
        assigned,
        available: branchTherapists
      }
    });
  } catch (err) {
    next(err);
  }
};

// @desc    Assign therapist(s) to a service
// @route   POST /api/v1/services/:id/therapists
exports.assignTherapists = async (req, res, next) => {
  try {
    const filter = scopeService.getServiceFilter(req.user, { _id: req.params.id });
    const service = await Service.findOne(filter);

    if (!service) {
      return res.status(404).json({ success: false, error: 'Service not found' });
    }

    const { therapistIds, therapistId, customFee, useDefaultFee } = req.body;

    const idsToAssign = Array.isArray(therapistIds) && therapistIds.length > 0
      ? therapistIds
      : (therapistId ? [therapistId] : []);

    if (idsToAssign.length === 0) {
      return res.status(400).json({ success: false, error: 'No therapist selected' });
    }

    const assignedNames = [];

    for (const tId of idsToAssign) {
      const therapistObj = await User.findOne({
        _id: tId,
        clinic: req.user.clinic,
        role: 'THERAPIST'
      });

      if (therapistObj) {
        assignedNames.push(therapistObj.name);

        const feeToSet = customFee !== undefined
          ? Number(customFee)
          : (service.defaultTherapistFee || service.basePrice);

        await TherapistService.findOneAndUpdate(
          { service: service._id, therapist: tId },
          {
            clinic: req.user.clinic,
            branch: service.branch,
            service: service._id,
            therapist: tId,
            customFee: feeToSet,
            useDefaultFee: useDefaultFee !== undefined ? Boolean(useDefaultFee) : false,
            status: 'Active'
          },
          { upsert: true, new: true }
        );
      }
    }

    service.activityLog.push({
      action: 'Therapists Assigned',
      performedBy: req.user._id,
      performedByName: req.user.name || 'Admin',
      date: new Date(),
      details: `Assigned: ${assignedNames.join(', ')}`
    });
    await service.save();

    // Return updated assigned list
    const updatedAssigned = await TherapistService.find({
      service: service._id
    }).populate('therapist', 'name email phone specialization therapistStatus appointmentFee avatar');

    res.status(200).json({
      success: true,
      message: 'Therapists assigned successfully',
      data: updatedAssigned
    });
  } catch (err) {
    next(err);
  }
};

// @desc    Update single therapist pricing for this service
// @route   PUT /api/v1/services/:id/therapists/:therapistId
exports.updateTherapistPricing = async (req, res, next) => {
  try {
    const { customFee, useDefaultFee, status } = req.body;

    const mapping = await TherapistService.findOne({
      service: req.params.id,
      therapist: req.params.therapistId
    }).populate('therapist', 'name');

    if (!mapping) {
      return res.status(404).json({ success: false, error: 'Therapist service assignment not found' });
    }

    if (customFee !== undefined) mapping.customFee = Number(customFee);
    if (useDefaultFee !== undefined) mapping.useDefaultFee = Boolean(useDefaultFee);
    if (status !== undefined) mapping.status = status;

    await mapping.save();

    // Log in service
    const service = await Service.findById(req.params.id);
    if (service) {
      service.activityLog.push({
        action: 'Pricing Updated',
        performedBy: req.user._id,
        performedByName: req.user.name || 'Admin',
        date: new Date(),
        details: `Updated fee for ${mapping.therapist?.name || 'Therapist'}: ₹${mapping.customFee} (Default: ${mapping.useDefaultFee ? 'ON' : 'OFF'})`
      });
      await service.save();
    }

    res.status(200).json({
      success: true,
      data: mapping
    });
  } catch (err) {
    next(err);
  }
};

// @desc    Remove therapist from service
// @route   DELETE /api/v1/services/:id/therapists/:therapistId
exports.removeTherapistFromService = async (req, res, next) => {
  try {
    const mapping = await TherapistService.findOneAndDelete({
      service: req.params.id,
      therapist: req.params.therapistId
    }).populate('therapist', 'name');

    if (!mapping) {
      return res.status(404).json({ success: false, error: 'Assignment not found' });
    }

    const service = await Service.findById(req.params.id);
    if (service) {
      service.activityLog.push({
        action: 'Therapist Removed',
        performedBy: req.user._id,
        performedByName: req.user.name || 'Admin',
        date: new Date(),
        details: `Removed ${mapping.therapist?.name || 'Therapist'} from service`
      });
      await service.save();
    }

    res.status(200).json({
      success: true,
      message: 'Therapist unassigned from service'
    });
  } catch (err) {
    next(err);
  }
};

// @desc    Batch update pricing for all therapists providing this service
// @route   PUT /api/v1/services/:id/pricing
exports.batchUpdatePricing = async (req, res, next) => {
  try {
    const { pricing } = req.body; // Array of { therapistId, customFee, useDefaultFee }

    if (!Array.isArray(pricing)) {
      return res.status(400).json({ success: false, error: 'Pricing array is required' });
    }

    const service = await Service.findById(req.params.id);
    if (!service) {
      return res.status(404).json({ success: false, error: 'Service not found' });
    }

    for (const item of pricing) {
      if (item.therapistId) {
        await TherapistService.findOneAndUpdate(
          { service: service._id, therapist: item.therapistId },
          {
            customFee: Number(item.customFee),
            useDefaultFee: Boolean(item.useDefaultFee)
          }
        );
      }
    }

    service.activityLog.push({
      action: 'Batch Pricing Updated',
      performedBy: req.user._id,
      performedByName: req.user.name || 'Admin',
      date: new Date(),
      details: `Updated pricing for ${pricing.length} therapists`
    });
    await service.save();

    const updated = await TherapistService.find({
      service: service._id
    }).populate('therapist', 'name email phone specialization therapistStatus appointmentFee avatar');

    res.status(200).json({
      success: true,
      message: 'Pricing matrix updated successfully',
      data: updated
    });
  } catch (err) {
    next(err);
  }
};
