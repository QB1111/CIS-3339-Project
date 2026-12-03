// This file contains API endpoints for interacting with the "events" collection in the MongoDB database
const express = require("express");
const router = express.Router();



// Middleware for authorization. For API calls that require authorization, this middleware checks if the header of API calls have a valid security token. If no security token or invalid security token, then the API call is not made.
const { requireAuth, requireRole } = require('../auth/authMiddleWare');
const { withOrg } = require('../utils/withOrg');

// importing data model schemas
const { events, clients } = require("../models/models");

// API endpoint to get all events for org
router.get("/", requireAuth, (req, res, next) => {
  events
    .find(withOrg({}, req), (error, data) => {
      if (error) {
        return next(error);
      } else {
        return res.json(data);
      }
    })
    // sort by date descending
    .sort({ date: -1 });
});

// API endpoint to GET single event by ID
router.get("/id/:id", requireAuth, (req, res, next) => {
  events.findOne(withOrg({ _id: req.params.id }, req), (error, data) => {
    if (error) {
      return next(error);
    } else if (!data) {
      res.status(400).send("Event not found");
    } else {
      res.json(data);
    }
  });
});

// API endpoint to GET events based on search query
// Ex: '...?name=Food&searchBy=name'
router.get("/search/", requireAuth, (req, res, next) => {
  const dbQuery = withOrg({}, req);
  switch (req.query.searchBy) {
    case "name":
      dbQuery.name = { $regex: `${req.query.name}`, $options: "i" };
      break;
    case "date":
      dbQuery.date = req.query.eventDate;
      break;
    default:
      return res.status(400).send("invalid searchBy");
  }
  events.find(dbQuery, (error, data) => {
    if (error) {
      return next(error);
    } else {
      res.json(data);
    }
  });
});

// API endpoint to GET events for which a client is signed up
router.get("/client/:id", requireAuth, (req, res, next) => {
  events.find(withOrg({ attendees: req.params.id }, req), (error, data) => {
    if (error) {
      return next(error);
    } else {
      res.json(data);
    }
  });
});

// API endpoint to GET events for which a client is not signed up
router.get(
  "/client/:id/not-registered",
  requireAuth,
  async (req, res, next) => {
    try {
      const eventsNotRegistered = await events.find({
        attendees: { $nin: [req.params.id] },
        ...withOrg({}, req),
      });
      res.json(eventsNotRegistered);
    } catch (error) {
      next(error);
    }
  }
);

// API endpoint to GET attendee details for an event
router.get("/attendees/:id", requireAuth, (req, res, next) => {
  events.findOne(withOrg({ _id: req.params.id }, req), (error, event) => {
    if (error) {
      return next(error);
    } else {
      if (!event)
        res.status(400).send("Event not found")
      else {
        const attendeeIds = event.attendees.map((attendee) =>
          attendee.toString()
        );
        clients.find(withOrg({ _id: { $in: attendeeIds } }, req, 'orgs'), (error, clients) => {
          if (error) {
            return next(error);
          } else {
            res.json(clients);
          }
        });
      }
    };
  });
});

// API endpoint to GET all events for a given service
router.get("/service/:id", requireAuth, async (req, res, next) => {
  try {
    const eventsWithService = await events
      .find(withOrg({ services: { $in: [req.params.id] } }, req))
      .select({ _id: 1, name: 1, date: 1, address: { line1: 1 } })
      .lean();
    res.json(eventsWithService);
  } catch (error) {
    next(error);
  }
});

// API endpoint to POST new event
router.post("/", requireAuth, requireRole('editor'), (req, res, next) => {
  const newEvent = Object.fromEntries(Object.entries(req.body || {}).filter(([key]) => ["name", "services", "date", "address", "description"].includes(key)));
  newEvent.org = req.user.orgId;
  events.create(newEvent, (error, data) => {
    if (error) {
      return next(error);
    } else {
      res.status(200).send("New event created successfully");
    }
  });
});

// API endpoint to PUT -> update event
router.put("/update/:id", requireAuth, requireRole('editor'), (req, res, next) => {
  events.findOneAndUpdate(
    withOrg({ _id: req.params.id }, req),
    { $set: Object.fromEntries(Object.entries(req.body).filter(([key]) => ["name", "services", "date", "address", "description"].includes(key))) },
    { runValidators: true },
    (error, data) => {
      if (error) {
        return next(error);
      } else {
        if (!data) return res.status(404).send("Event not found");
        res.status(200).send("Event updated successfully");
      }
    }
  );
});

// API endpoint to PUT -> add attendee to event
router.put("/register", requireAuth, requireRole('editor'), async (req, res, next) => {
  try {
    const client = await clients.findOne(withOrg({ _id: req.query.client }, req, 'orgs'));
    if (!client) return res.status(404).send("Client not found");
    const result = await events.updateOne(withOrg({ _id: req.query.event, attendees: { $ne: client._id } }, req), { $addToSet: { attendees: client._id } });
    if (!result.modifiedCount) return res.status(400).send("Event not found or client already registered");
    res.status(200).send("Client added to event");
  } catch (error) { next(error); }
});

router.put("/deregister", requireAuth, requireRole('editor'), async (req, res, next) => {
  try {
    const result = await events.updateOne(withOrg({ _id: req.query.event }, req), { $pull: { attendees: req.query.client } });
    if (!result.matchedCount) return res.status(404).send("Event not found");
    res.send("Client deregistered with event");
  } catch (error) { next(error); }
});

// API endpoint to hard DELETE event by ID
router.delete("/:id", requireAuth, requireRole('editor'), (req, res, next) => {
  events.findOne(withOrg({ _id: req.params.id }, req), (error, data) => {
    if (error) {
      return next(error);
    } else if (!data) {
      res.status(400).send("Event not found");
    } else {
      // only delete event if no clients are signed up
      if (data.attendees.length === 0) {
        events.findOneAndDelete(
          withOrg({ _id: req.params.id }, req),
          (error, data) => {
            if (error) {
              return next(error);
            } else if (!data) {
              res.status(400).send("Event not found");
            } else {
              res.status(200).send("Event deleted successfully");
            }
          }
        );
      } else {
        res.status(400).send("Event has attendees and can't be deleted.");
      }
    }
  });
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
