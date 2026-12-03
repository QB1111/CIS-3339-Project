// This file contains API endpoints for interacting with the "events" collection in the MongoDB database
const express = require("express");
const router = express.Router();



// Middleware for authorization. For API calls that require authorization, this middleware checks if the header of API calls have a valid security token. If no security token or invalid security token, then the API call is not made.
const { requireAuth, requireRole } = require('../auth/authMiddleWare');
const { withOrg } = require('../utils/withOrg');
const { ApiError } = require('../utils/apiError');

// importing data model schemas
const { events, clients, services } = require("../models/models");

// Validate record IDs before querying MongoDB.
function validateId(id) {
  if (typeof id !== 'string' || !/^[a-fA-F0-9]{24}$/.test(id)) {
    throw new ApiError(400, 'Invalid record ID');
  }
}

// Escape search input so it is treated as literal text.
function escapeSearch(value) {
  if (typeof value !== 'string' || value.length > 200) {
    throw new ApiError(400, 'Invalid search value');
  }

  return value.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
}

// Get all events for the authenticated organization.
router.get("/", requireAuth, async (req, res, next) => {
  try {
    const data = await events.find(
      withOrg({}, req)
    ).sort({ date: -1 });

    return res.json(data);
  } catch (error) {
    return next(error);
  }
});

// Get one event.
router.get("/id/:id", requireAuth, async (req, res, next) => {
  try {
    validateId(req.params.id);

    const event = await events.findOne(
      withOrg({ _id: req.params.id }, req)
    );

    if (!event) {
      throw new ApiError(404, 'Event not found');
    }

    return res.json(event);
  } catch (error) {
    return next(error);
  }
});

// Search events by name or date.
router.get("/search/", requireAuth, async (req, res, next) => {
  try {
    const filter = withOrg({}, req);

    switch (req.query.searchBy) {
      case 'name':
        filter.name = {
          $regex: escapeSearch(req.query.name ?? ''),
          $options: 'i'
        };
        break;

      case 'date': {
        const value = req.query.eventDate;

        if (typeof value !== 'string' || !value.trim()) {
          throw new ApiError(400, 'Invalid event date');
        }

        const date = new Date(value);

        if (Number.isNaN(date.getTime())) {
          throw new ApiError(400, 'Invalid event date');
        }

        const start = new Date(date);
        start.setUTCHours(0, 0, 0, 0);

        const end = new Date(start);
        end.setUTCDate(end.getUTCDate() + 1);

        filter.date = { $gte: start, $lt: end };
        break;
      }

      default:
        throw new ApiError(400, 'Invalid searchBy');
    }

    const data = await events.find(filter).sort({ date: -1 });

    return res.json(data);
  } catch (error) {
    return next(error);
  }
});

// Verify that a client belongs to the current organization.
async function requireClient(id, req) {
  validateId(id);

  const client = await clients.findOne(
    withOrg({ _id: id }, req, 'orgs')
  );

  if (!client) {
    throw new ApiError(404, 'Client not found');
  }

  return client;
}

// Get events registered by a client.
router.get("/client/:id", requireAuth, async (req, res, next) => {
  try {
    const client = await requireClient(req.params.id, req);

    const data = await events.find(
      withOrg({ attendees: client._id }, req)
    );

    return res.json(data);
  } catch (error) {
    return next(error);
  }
});

// Get events not registered by a client.
router.get("/client/:id/not-registered", requireAuth, async (req, res, next) => {
  try {
    const client = await requireClient(req.params.id, req);

    const data = await events.find(
      withOrg({ attendees: { $nin: [client._id] } }, req)
    );

    return res.json(data);
  } catch (error) {
    return next(error);
  }
});

// Get attendee details for an event.
router.get("/attendees/:id", requireAuth, async (req, res, next) => {
  try {
    validateId(req.params.id);

    const event = await events.findOne(
      withOrg({ _id: req.params.id }, req)
    );

    if (!event) {
      throw new ApiError(404, 'Event not found');
    }

    const data = await clients.find(
      withOrg({ _id: { $in: event.attendees } }, req, 'orgs')
    );

    return res.json(data);
  } catch (error) {
    return next(error);
  }
});

// Get events associated with a service.
router.get("/service/:id", requireAuth, async (req, res, next) => {
  try {
    validateId(req.params.id);

    const service = await services.findOne(
      withOrg({ _id: req.params.id }, req)
    );

    if (!service) {
      throw new ApiError(404, 'Service not found');
    }

    const data = await events.find(
      withOrg({ services: service._id }, req)
    ).select({
      _id: 1,
      name: 1,
      date: 1,
      address: { line1: 1 }
    }).lean();

    return res.json(data);
  } catch (error) {
    return next(error);
  }
});

// Validate that all selected services belong to the current organization.
async function validateServices(serviceIds, req) {
  if (!Array.isArray(serviceIds)) {
    throw new ApiError(400, 'Services must be an array');
  }

  if (serviceIds.some(id =>
    typeof id !== 'string' || !/^[a-fA-F0-9]{24}$/.test(id)
  )) {
    throw new ApiError(400, 'Invalid service ID');
  }

  const uniqueIds = [...new Set(
    serviceIds.map(id => id.toLowerCase())
  )];

  if (uniqueIds.length === 0) {
    return [];
  }

  const count = await services.countDocuments(
    withOrg({ _id: { $in: uniqueIds } }, req)
  );

  if (count !== uniqueIds.length) {
    throw new ApiError(404, 'One or more services not found');
  }

  return uniqueIds;
}

function getEventFields(body) {
  const allowedFields = [
    'name',
    'services',
    'date',
    'address',
    'description'
  ];

  return Object.fromEntries(
    Object.entries(body || {}).filter(
      ([key]) => allowedFields.includes(key)
    )
  );
}

// Create a new event.
router.post("/", requireAuth, requireRole('editor'), async (req, res, next) => {
  try {
    const newEvent = getEventFields(req.body);

    newEvent.services = await validateServices(
      newEvent.services === undefined ? [] : newEvent.services,
      req
    );

    newEvent.org = req.user.orgId;

    await events.create(newEvent);

    return res.status(200).send('New event created successfully');
  } catch (error) {
    return next(error);
  }
});

// Update an existing event.
router.put("/update/:id", requireAuth, requireRole('editor'), async (req, res, next) => {
  try {
    const updates = getEventFields(req.body);

    if (Object.keys(updates).length === 0) {
      throw new ApiError(400, 'No valid event fields provided');
    }

    const filter = withOrg({ _id: req.params.id }, req);

    const existingEvent = await events.findOne(filter);

    if (!existingEvent) {
      throw new ApiError(404, 'Event not found');
    }

    if (Object.prototype.hasOwnProperty.call(updates, 'services')) {
      updates.services = await validateServices(updates.services, req);
    }

    const updatedEvent = await events.findOneAndUpdate(
      filter,
      { $set: updates },
      { runValidators: true, new: true }
    );

    if (!updatedEvent) {
      throw new ApiError(404, 'Event not found');
    }

    return res.status(200).send('Event updated successfully');
  } catch (error) {
    return next(error);
  }
});

// API endpoint to PUT -> add attendee to event
router.put("/register", requireAuth, requireRole('editor'), async (req, res, next) => {
  try {
    const { client: clientId, event: eventId } = req.query;

    if (
      typeof clientId !== 'string' ||
      typeof eventId !== 'string' ||
      !/^[a-fA-F0-9]{24}$/.test(clientId) ||
      !/^[a-fA-F0-9]{24}$/.test(eventId)
    ) {
      throw new ApiError(400, 'Valid client and event IDs are required');
    }

    const client = await clients.findOne(
      withOrg({ _id: clientId }, req, 'orgs')
    );

    if (!client) {
      throw new ApiError(404, 'Client not found');
    }

    const result = await events.updateOne(
      withOrg({ _id: eventId }, req),
      { $addToSet: { attendees: client._id } }
    );

    if (!result.matchedCount) {
      throw new ApiError(404, 'Event not found');
    }

    if (!result.modifiedCount) {
      return res.status(200).json({
        message: 'Already registered'
      });
    }

    return res.status(200).json({
      clientId: client._id,
      eventId: eventId
    });
  } catch (error) {
    return next(error);
  }
});

router.put("/deregister", requireAuth, requireRole('editor'), async (req, res, next) => {
  try {
    const { client: clientId, event: eventId } = req.query;

    if (
      typeof clientId !== 'string' ||
      typeof eventId !== 'string' ||
      !/^[a-fA-F0-9]{24}$/.test(clientId) ||
      !/^[a-fA-F0-9]{24}$/.test(eventId)
    ) {
      throw new ApiError(400, 'Valid client and event IDs are required');
    }

    const client = await clients.findOne(
      withOrg({ _id: clientId }, req, 'orgs')
    );

    if (!client) {
      throw new ApiError(404, 'Client not found');
    }

    const result = await events.updateOne(
      withOrg({ _id: eventId }, req),
      { $pull: { attendees: client._id } }
    );

    if (!result.matchedCount) {
      throw new ApiError(404, 'Event not found');
    }

    if (!result.modifiedCount) {
      return res.status(200).json({
        message: 'Not registered'
      });
    }

    return res.status(200).json({
      clientId: client._id,
      eventId: eventId
    });
  } catch (error) {
    return next(error);
  }
});

// Delete an event only when it has no attendees.
router.delete("/:id", requireAuth, requireRole('editor'), async (req, res, next) => {
  try {
    validateId(req.params.id);

    const filter = withOrg({ _id: req.params.id }, req);

    const deleted = await events.findOneAndDelete({
      ...filter,
      attendees: { $size: 0 }
    });

    if (deleted) {
      return res.status(200).send('Event deleted successfully');
    }

    const event = await events.findOne(filter);

    if (!event) {
      throw new ApiError(404, 'Event not found');
    }

    throw new ApiError(400, 'Event has attendees and cannot be deleted');
  } catch (error) {
    return next(error);
  }
});

// GET event attendance for the past two months for dashboard
router.get("/attendance", requireAuth, (req, res, next) => {
  const twoMonthsAgo = new Date();
  twoMonthsAgo.setMonth(twoMonthsAgo.getMonth() - 2);
  events
    .find({ ...withOrg({}, req), date: { $gte: twoMonthsAgo } }, (error, data) => {
      if (error) {
        return next(error);
      } else {
        res.json(data);
      }
    })
    .sort({ date: 1 });
});

module.exports = router;
