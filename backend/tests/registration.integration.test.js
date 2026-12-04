const { test } = require('node:test');
const assert = require('node:assert/strict');
const mongoose = require('mongoose');
const jwt = require('jsonwebtoken');
const crypto = require('node:crypto');
const { spawn } = require('node:child_process');
const path = require('node:path');

require('dotenv').config({
  path: path.join(__dirname, '../.env')
});

test('Registration integrity and organization isolation', {
  timeout: 120000
}, async (t) => {
  const source = process.env.MONGO_URL;

  assert.ok(source, 'MONGO_URL is required');

  const dbName = 'cis3339_integration_' +
    crypto.randomBytes(8).toString('hex');

  const uri = new URL(source);
  uri.pathname = '/' + dbName;

  const testUri = uri.toString();

  const orgA = new mongoose.Types.ObjectId();
  const orgB = new mongoose.Types.ObjectId();

  const secret = crypto.randomBytes(32).toString('hex');

  const port = 3099;
  const base = 'http://localhost:' + port;

  let server;
  let connected = false;

  try {
    await mongoose.connect(testUri, {
      serverSelectionTimeoutMS: 15000
    });

    connected = true;

    assert.equal(mongoose.connection.name, dbName);

    const {
      clients, events, orgs
    } = require('../models/models');

    await orgs.create([
      { _id: orgA, name: 'Integration Organization A' },
      { _id: orgB, name: 'Integration Organization B' }
    ]);

    const clientA = await clients.create({
      firstName: 'Integration',
      lastName: 'Client A',
      phoneNumber: { primary: '7135550101' },
      address: { city: 'Houston' },
      orgs: [orgA]
    });

    const clientB = await clients.create({
      firstName: 'Integration',
      lastName: 'Client B',
      phoneNumber: { primary: '7135550102' },
      address: { city: 'Houston' },
      orgs: [orgB]
    });

    const eventA = await events.create({
      name: 'Integration Event A',
      date: new Date(),
      org: orgA,
      attendees: [],
      services: []
    });

    const eventB = await events.create({
      name: 'Integration Event B',
      date: new Date(),
      org: orgB,
      attendees: [],
      services: []
    });

    server = spawn(process.execPath, ['app.js'], {
      cwd: path.join(__dirname, '..'),
      env: {
        ...process.env,
        MONGO_URL: testUri,
        ORG_ID: String(orgA),
        JWT_SECRET: secret,
        PORT: String(port),
        CORS_ORIGIN: 'http://localhost:5173'
      },
      stdio: 'ignore'
    });

    let ready = false;

    for (let i = 0; i < 60; i++) {
      if (server.exitCode !== null) {
        throw new Error('Test backend exited early');
      }

      try {
        const res = await fetch(base + '/health', {
          signal: AbortSignal.timeout(1000)
        });

        if (res.ok) {
          ready = true;
          break;
        }
      } catch {}

      await new Promise(resolve => setTimeout(resolve, 500));
    }

    assert.ok(ready, 'Test backend must be healthy');

    function token(role, org) {
      return jwt.sign({
        name: 'Integration Test',
        role,
        orgId: String(org)
      }, secret, { expiresIn: '1h' });
    }

    const editor = token('editor', orgA);
    const viewer = token('viewer', orgA);

    async function request(action, client, event, auth = editor) {
      const query = new URLSearchParams({
        client: String(client),
        event: String(event)
      });

      const res = await fetch(
        base + '/events/' + action + '?' + query,
        {
          method: 'PUT',
          headers: {
            Authorization: 'Bearer ' + auth,
            'Content-Type': 'application/json'
          },
          body: '{}',
          signal: AbortSignal.timeout(10000)
        }
      );

      return {
        status: res.status,
        body: await res.json()
      };
    }

    await t.test('First registration succeeds', async () => {
      const r = await request(
        'register', clientA._id, eventA._id
      );

      assert.ok([200, 201].includes(r.status));

      const record = await events.findById(eventA._id);
      assert.equal(record.attendees.length, 1);
      assert.equal(
        String(record.attendees[0]),
        String(clientA._id)
      );
    });

    await t.test('Duplicate registration is idempotent', async () => {
      const r = await request(
        'register', clientA._id, eventA._id
      );

      assert.equal(r.status, 200);
      assert.equal(r.body.message, 'Already registered');

      const record = await events.findById(eventA._id);
      assert.equal(record.attendees.length, 1);
    });

    await t.test('Viewer registration is denied', async () => {
      const r = await request(
        'register', clientA._id, eventA._id, viewer
      );

      assert.equal(r.status, 403);
    });

    await t.test('Foreign client is rejected', async () => {
      const r = await request(
        'register', clientB._id, eventA._id
      );

      assert.equal(r.status, 404);
    });

    await t.test('Foreign event is rejected', async () => {
      const r = await request(
        'register', clientA._id, eventB._id
      );

      assert.equal(r.status, 404);
    });

    await t.test('Missing client is rejected', async () => {
      const r = await request(
        'register',
        new mongoose.Types.ObjectId(),
        eventA._id
      );

      assert.equal(r.status, 404);
    });

    await t.test('First deregistration succeeds', async () => {
      const r = await request(
        'deregister', clientA._id, eventA._id
      );

      assert.ok([200, 204].includes(r.status));

      const record = await events.findById(eventA._id);
      assert.equal(record.attendees.length, 0);
    });

    await t.test('Absent registration is idempotent', async () => {
      const r = await request(
        'deregister', clientA._id, eventA._id
      );

      assert.equal(r.status, 200);
      assert.equal(r.body.message, 'Not registered');
    });

    await t.test('Viewer deregistration is denied', async () => {
      const r = await request(
        'deregister', clientA._id, eventA._id, viewer
      );

      assert.equal(r.status, 403);
    });

    await t.test('Foreign organization remains unchanged', async () => {
      const record = await events.findById(eventB._id);

      assert.equal(record.attendees.length, 0);
    });

  } finally {
    if (server) {
      server.kill();
    }

    try {
      if (
        connected &&
        mongoose.connection.name === dbName &&
        /^cis3339_integration_[a-f0-9]{16}$/.test(dbName)
      ) {
        await mongoose.connection.dropDatabase();
        console.log('Temporary test database removed.');
      }
    } finally {
      await mongoose.disconnect();
    }
  }
});
