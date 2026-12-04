const { test } = require('node:test');
const assert = require('node:assert/strict');
const jwt = require('jsonwebtoken');

const {
  requireAuth,
  requireRole
} = require('../auth/authMiddleWare');

const { withOrg } = require('../utils/withOrg');
const { ApiError, errorHandler } = require('../utils/apiError');

const orgA = '507f1f77bcf86cd799439011';
const orgB = '507f1f77bcf86cd799439012';

process.env.JWT_SECRET = 'isolated-unit-test-secret';

function token(role, orgId = orgA, secret = process.env.JWT_SECRET) {
  return jwt.sign(
    { name: 'Test User', role, orgId },
    secret,
    { expiresIn: '1h' }
  );
}

function authenticate(value) {
  const req = {
    header: () => value ? 'Bearer ' + value : ''
  };

  let error;

  requireAuth(req, {}, err => { error = err; });

  return { req, error };
}

test('missing authentication returns 401', () => {
  assert.equal(authenticate().error.statusCode, 401);
});

test('invalid authentication returns 401', () => {
  assert.equal(authenticate('invalid').error.statusCode, 401);
});

test('a token signed with the wrong secret is rejected', () => {
  const result = authenticate(
    token('editor', orgA, 'different-secret')
  );

  assert.equal(result.error.statusCode, 401);
});

test('editor authentication succeeds', () => {
  const result = authenticate(token('editor'));

  assert.equal(result.error, undefined);
  assert.equal(result.req.user.role, 'editor');
});

test('viewer authentication succeeds', () => {
  const result = authenticate(token('viewer'));

  assert.equal(result.error, undefined);
  assert.equal(result.req.user.role, 'viewer');
});

test('unsupported roles are rejected', () => {
  assert.equal(
    authenticate(token('guest')).error.statusCode,
    403
  );
});

test('viewer cannot perform editor actions', () => {
  const { req } = authenticate(token('viewer'));

  requireRole('editor')(req, {}, error => {
    assert.equal(error.statusCode, 403);
  });
});

test('editor can perform editor actions', () => {
  const { req } = authenticate(token('editor'));

  requireRole('editor')(req, {}, error => {
    assert.equal(error, undefined);
  });
});

test('organization filter overrides a foreign organization', () => {
  const { req } = authenticate(token('editor'));

  const filter = withOrg({ org: orgB, name: 'Example' }, req);

  assert.equal(String(filter.org), orgA);
  assert.equal(filter.name, 'Example');
});

test('client queries use the authenticated organization', () => {
  const { req } = authenticate(token('viewer', orgB));

  const filter = withOrg({ orgs: orgA }, req, 'orgs');

  assert.equal(String(filter.orgs), orgB);
});

test('missing organization is rejected', () => {
  assert.throws(
    () => withOrg({}, { user: {} }),
    error => error.statusCode === 401
  );
});

test('central error handler returns readable JSON', () => {
  const res = {
    status(code) {
      this.code = code;
      return this;
    },
    json(body) {
      this.body = body;
      return this;
    }
  };

  errorHandler(
    new ApiError(404, 'Record not found'),
    {},
    res,
    () => {}
  );

  assert.equal(res.code, 404);
  assert.deepEqual(res.body, { error: 'Record not found' });
});
