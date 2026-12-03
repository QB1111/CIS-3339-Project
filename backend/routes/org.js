const express = require('express');
const router = express.Router();

const { orgs } = require('../models/models');
const { ApiError } = require('../utils/apiError');

// Public organization name used by the login page.
router.get('/', async (req, res, next) => {
  try {
    const organization = await orgs.findOne({
      _id: process.env.ORG_ID
    }).select('name');

    if (!organization) {
      throw new ApiError(404, 'Organization not found');
    }

    return res.json(organization.name);
  } catch (error) {
    return next(error);
  }
});

module.exports = router;
