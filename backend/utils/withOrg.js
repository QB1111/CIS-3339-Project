const mongoose = require('mongoose');

// Scope database queries to the authenticated user's organization.
function withOrg(filter, req, field = 'org') {
  const orgId = req.user && req.user.orgId;

  if (
    typeof orgId !== 'string' ||
    !/^[a-fA-F0-9]{24}$/.test(orgId)
  ) {
    const error = new Error('Invalid organization');
    error.statusCode = 401;
    throw error;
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
