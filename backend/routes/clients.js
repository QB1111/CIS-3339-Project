const express = require('express');
const router = express.Router();

const { requireAuth, requireRole } = require('../auth/authMiddleWare');
const { withOrg } = require('../utils/withOrg');
const { ApiError } = require('../utils/apiError');
const { clients, events } = require('../models/models');

function validateId(id) {
  if (typeof id !== 'string' || !/^[a-fA-F0-9]{24}$/.test(id)) {
    throw new ApiError(400, 'Invalid client ID');
  }
}

function escapeSearch(value) {
  if (typeof value !== 'string' || value.length > 200) {
    throw new ApiError(400, 'Invalid search value');
  }

  return value.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
}

function getClientFields(body) {
  const allowedFields = [
    'firstName',
    'middleName',
    'lastName',
    'email',
    'phoneNumber',
    'address'
  ];

  return Object.fromEntries(
    Object.entries(body || {}).filter(
      ([key]) => allowedFields.includes(key)
    )
  );
}

// Get all clients belonging to the current organization.
router.get('/', requireAuth, async (req, res, next) => {
  try {
    const data = await clients.find(
      withOrg({}, req, 'orgs')
    );

    return res.json(data);
  } catch (error) {
    return next(error);
  }
});

// Get one client by ID.
router.get('/id/:id', requireAuth, async (req, res, next) => {
  try {
    validateId(req.params.id);

    const client = await clients.findOne(
      withOrg({ _id: req.params.id }, req, 'orgs')
    );

    if (!client) {
      throw new ApiError(404, 'Client not found');
    }

    return res.json(client);
  } catch (error) {
    return next(error);
  }
});

// Search clients by name or phone number.
router.get('/search', requireAuth, async (req, res, next) => {
  try {
    const filter = withOrg({}, req, 'orgs');

    switch (req.query.searchBy) {
      case 'name':
        if (req.query.firstName !== undefined) {
          filter.firstName = {
            $regex: escapeSearch(req.query.firstName),
            $options: 'i'
          };
        }

        if (req.query.lastName !== undefined) {
          filter.lastName = {
            $regex: escapeSearch(req.query.lastName),
            $options: 'i'
          };
        }
        break;

      case 'number':
        if (req.query.phoneNumber !== undefined) {
          filter['phoneNumber.primary'] = {
            $regex: escapeSearch(req.query.phoneNumber),
            $options: 'i'
          };
        }
        break;

      default:
        throw new ApiError(400, 'Invalid searchBy');
    }

    const data = await clients.find(filter);

    return res.json(data);
  } catch (error) {
    return next(error);
  }
});

// Create a client for the current organization.
router.post('/', requireAuth, requireRole('editor'), async (req, res, next) => {
  try {
    const newClient = getClientFields(req.body);

    newClient.orgs = [req.user.orgId];

    await clients.create(newClient);

    return res.status(200).send('New client created successfully');
  } catch (error) {
    return next(error);
  }
});

// Update a client without affecting other organizations.
router.put('/update/:id', requireAuth, requireRole('editor'), async (req, res, next) => {
  try {
    validateId(req.params.id);

    const filter = withOrg(
      { _id: req.params.id },
      req,
      'orgs'
    );

    const client = await clients.findOne(filter);

    if (!client) {
      throw new ApiError(404, 'Client not found');
    }

    if (client.orgs.length !== 1) {
      throw new ApiError(400, 'Shared client records cannot be modified');
    }

    const updates = getClientFields(req.body);

    if (Object.keys(updates).length === 0) {
      throw new ApiError(400, 'No valid client fields provided');
    }

    const updated = await clients.findOneAndUpdate(
      {
        ...filter,
        $and: [{ orgs: { $size: 1 } }]
      },
      { $set: updates },
      { runValidators: true, new: true }
    );

    if (!updated) {
      throw new ApiError(400, 'Client is no longer available for update');
    }

    return res.status(201).send('Client updated successfully');
  } catch (error) {
    return next(error);
  }
});

// Delete a client only when it is safe to do so.
router.delete('/:id', requireAuth, requireRole('editor'), async (req, res, next) => {
  try {
    validateId(req.params.id);

    const filter = withOrg(
      { _id: req.params.id },
      req,
      'orgs'
    );

    const client = await clients.findOne(filter);

    if (!client) {
      throw new ApiError(404, 'Client not found');
    }

    if (client.orgs.length !== 1) {
      throw new ApiError(400, 'Shared client records cannot be deleted');
    }

    const registeredEvent = await events.exists(
      withOrg({ attendees: client._id }, req)
    );

    if (registeredEvent) {
      throw new ApiError(
        400,
        'Client is registered for events and cannot be deleted'
      );
    }

    const deleted = await clients.findOneAndDelete({
      ...filter,
      $and: [{ orgs: { $size: 1 } }]
    });

    if (!deleted) {
      throw new ApiError(400, 'Client is no longer available for deletion');
    }

    return res.status(200).send('Client deleted successfully');
  } catch (error) {
    return next(error);
  }
});

// Dashboard: count clients by ZIP code.
router.get('/byzip', requireAuth, async (req, res, next) => {
  try {
    const data = await clients.aggregate([
      {
        $match: {
          ...withOrg({}, req, 'orgs'),
          'address.zip': {
            $exists: true,
            $nin: ['', null]
          }
        }
      },
      {
        $group: {
          _id: '$address.zip',
          count: { $sum: 1 }
        }
      },
      {
        $sort: { _id: 1 }
      }
    ]);

    return res.json(data);
  } catch (error) {
    return next(error);
  }
});

module.exports = router;
