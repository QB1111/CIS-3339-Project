const mongoose = require('mongoose');
const { ApiError } = require('./apiError');

function withOrg(filter, req, field = 'org') {
  const orgId = req.user && req.user.orgId;

  if (
    typeof orgId !== 'string' ||
    !/^[a-fA-F0-9]{24}$/.test(orgId)
  ) {
    throw new ApiError(401, 'Invalid organization');
  }

  if (!['org', 'orgs'].includes(field)) {
    throw new Error('Invalid organization field');
  }

  return {
    ...filter,
    [field]: new mongoose.Types.ObjectId(orgId)
  };
}

module.exports = { withOrg };
