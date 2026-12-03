const express = require('express');
const router = express.Router();

const { requireAuth, requireRole } = require('../auth/authMiddleWare');
const { withOrg } = require('../utils/withOrg');
const { ApiError } = require('../utils/apiError');
const { services, events } = require('../models/models');

function validateId(id) {
  if (typeof id !== 'string' || !/^[a-fA-F0-9]{24}$/.test(id)) {
    throw new ApiError(400, 'Invalid service ID');
  }
}

function escapeSearch(value) {
  if (typeof value !== 'string' || value.length > 200) {
    throw new ApiError(400, 'Invalid search value');
  }

  return value.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
}

function getServiceFields(body) {
  const allowedFields = [
    'name',
    'description',
    'status'
  ];

  return Object.fromEntries(
    Object.entries(body || {}).filter(
      ([key]) => allowedFields.includes(key)
    )
  );
}

// Get all services for the authenticated organization.
router.get('/', requireAuth, async (req, res, next) => {
  try {
    const data = await services.find(
      withOrg({}, req)
    ).sort({ _id: -1 });

    return res.json(data);
  } catch (error) {
    return next(error);
  }
});

// Get one service by ID.
router.get('/id/:id', requireAuth, async (req, res, next) => {
  try {
    validateId(req.params.id);

    const service = await services.findOne(
      withOrg({ _id: req.params.id }, req)
    );

    if (!service) {
      throw new ApiError(404, 'Service not found');
    }

    return res.json(service);
  } catch (error) {
    return next(error);
  }
});

// Search services by name or description.
router.get('/search', requireAuth, async (req, res, next) => {
  try {
    const filter = withOrg({}, req);

    switch (req.query.searchBy) {
      case 'name':
        filter.name = {
          $regex: escapeSearch(req.query.name ?? ''),
          $options: 'i'
        };
        break;

      case 'description':
        filter.description = {
          $regex: escapeSearch(req.query.description ?? ''),
          $options: 'i'
        };
        break;

      default:
        throw new ApiError(400, 'Invalid searchBy');
    }

    const data = await services.find(filter).sort({ _id: -1 });

    return res.json(data);
  } catch (error) {
    return next(error);
  }
});

// Create a service for the authenticated organization.
router.post('/', requireAuth, requireRole('editor'), async (req, res, next) => {
  try {
    const newService = getServiceFields(req.body);

    newService.org = req.user.orgId;

    await services.create(newService);

    return res.status(200).send('New service created successfully');
  } catch (error) {
    return next(error);
  }
});

// Update an existing service.
router.put('/update/:id', requireAuth, requireRole('editor'), async (req, res, next) => {
  try {
    validateId(req.params.id);

    const updates = getServiceFields(req.body);

    if (Object.keys(updates).length === 0) {
      throw new ApiError(400, 'No valid service fields provided');
    }

    const updated = await services.findOneAndUpdate(
      withOrg({ _id: req.params.id }, req),
      { $set: updates },
      { runValidators: true, new: true }
    );

    if (!updated) {
      throw new ApiError(404, 'Service not found');
    }

    return res.status(201).send('Service updated successfully');
  } catch (error) {
    return next(error);
  }
});

// Delete a service only when no event is using it.
router.delete('/:id', requireAuth, requireRole('editor'), async (req, res, next) => {
  try {
    validateId(req.params.id);

    const filter = withOrg({ _id: req.params.id }, req);

    const service = await services.findOne(filter);

    if (!service) {
      throw new ApiError(404, 'Service not found');
    }

    const linkedEvent = await events.exists(
      withOrg({ services: service._id }, req)
    );

    if (linkedEvent) {
      throw new ApiError(
        400,
        'Service cannot be deleted because it is being used by events'
      );
    }

    const deleted = await services.findOneAndDelete(filter);

    if (!deleted) {
      throw new ApiError(404, 'Service not found');
    }

    return res.status(200).send('Service deleted successfully');
  } catch (error) {
    return next(error);
  }
});

module.exports = router;
