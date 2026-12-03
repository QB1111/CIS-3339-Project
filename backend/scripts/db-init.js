const path = require('path');
const crypto = require('crypto');
const mongoose = require('mongoose');
const bcrypt = require('bcrypt');

require('dotenv').config({
  path: path.resolve(__dirname, '../.env')
});

const {
  orgs,
  users,
  clients,
  services,
  events
} = require('../models/models');

const summary = {
  created: 0,
  existing: 0,
  updated: 0
};

function validateConfig() {
  const required = [
    'MONGO_URL',
    'ORG_ID',
    'JWT_SECRET',
    'CORS_ORIGIN',
    'PORT',
    'SEED_VIEWER_USERNAME',
    'SEED_VIEWER_PASSWORD',
    'SEED_EDITOR_USERNAME',
    'SEED_EDITOR_PASSWORD'
  ];

  for (const key of required) {
    if (!process.env[key] || !process.env[key].trim()) {
      throw new Error(`Missing required configuration: ${key}`);
    }
  }

  if (!/^[a-fA-F0-9]{24}$/.test(process.env.ORG_ID)) {
    throw new Error('ORG_ID must be a valid MongoDB ObjectId');
  }

  if (!/^mongodb(\+srv)?:\/\//.test(process.env.MONGO_URL)) {
    throw new Error('MONGO_URL must be a MongoDB connection string');
  }

  const port = Number(process.env.PORT);

  if (!Number.isInteger(port) || port < 1 || port > 65535) {
    throw new Error('PORT must be a valid port number');
  }

  const origin = new URL(process.env.CORS_ORIGIN);

  if (!['http:', 'https:'].includes(origin.protocol)) {
    throw new Error('CORS_ORIGIN must use HTTP or HTTPS');
  }

  if (
    process.env.SEED_EDITOR_USERNAME.trim() ===
    process.env.SEED_VIEWER_USERNAME.trim()
  ) {
    throw new Error('Editor and viewer usernames must be different');
  }
}

function stableId(orgId, key) {
  const hex = crypto
    .createHash('sha256')
    .update(`cis3339-sprint3:${orgId}:${key}`)
    .digest('hex')
    .slice(0, 24);

  return new mongoose.Types.ObjectId(hex);
}

async function ensureRecord(Model, filter, values, label) {
  const existing = await Model.findOne(filter);

  if (existing) {
    summary.existing++;
    console.log(`EXISTS | ${label}`);
    return existing;
  }

  const result = await Model.updateOne(
    filter,
    { $setOnInsert: values },
    {
      upsert: true,
      runValidators: true,
      setDefaultsOnInsert: true
    }
  );

  if (result.upsertedCount === 1) {
    summary.created++;
    console.log(`CREATED | ${label}`);
  } else {
    summary.existing++;
    console.log(`EXISTS | ${label}`);
  }

  return Model.findOne(filter);
}

async function ensureUser(orgId, username, password, role) {
  const filter = {
    org: orgId,
    username
  };

  const existing = await users.findOne(filter);

  if (existing) {
    const correctPassword = await bcrypt.compare(
      password,
      existing.password
    );

    if (existing.role === role && correctPassword) {
      summary.existing++;
      console.log(`EXISTS | ${role} account`);
      return existing;
    }

    const changes = { role };

    if (!correctPassword) {
      changes.password = await bcrypt.hash(password, 10);
    }

    await users.updateOne(
      { _id: existing._id, org: orgId },
      { $set: changes },
      { runValidators: true }
    );

    summary.updated++;
    console.log(`UPDATED | ${role} account`);

    return users.findOne(filter);
  }

  return ensureRecord(
    users,
    filter,
    {
      _id: stableId(orgId, `user:${username}`),
      username,
      password: await bcrypt.hash(password, 10),
      role,
      org: orgId
    },
    `${role} account`
  );
}

async function createIndexes() {
  await users.collection.createIndex(
    { org: 1, username: 1 },
    { unique: true }
  );

  await clients.collection.createIndex({
    orgs: 1,
    lastName: 1,
    firstName: 1
  });

  await clients.collection.createIndex({
    orgs: 1,
    'address.zip': 1
  });

  await events.collection.createIndex({
    org: 1,
    date: -1
  });

  await events.collection.createIndex({
    org: 1,
    attendees: 1
  });

  await events.collection.createIndex({
    org: 1,
    services: 1
  });

  await services.collection.createIndex({
    org: 1,
    name: 1
  });

  console.log('PASS | Required database indexes available');
}

async function main() {
  validateConfig();

  console.log('PASS | Configuration validated');

  mongoose.set('strictQuery', false);

  await mongoose.connect(process.env.MONGO_URL, {
    serverSelectionTimeoutMS: 15000
  });

  console.log('PASS | Database connected');

  const orgId = new mongoose.Types.ObjectId(
    process.env.ORG_ID
  );

  await createIndexes();

  await ensureRecord(
    orgs,
    { _id: orgId },
    {
      _id: orgId,
      name: 'Community Services Demo'
    },
    'Organization'
  );

  await ensureUser(
    orgId,
    process.env.SEED_EDITOR_USERNAME.trim(),
    process.env.SEED_EDITOR_PASSWORD,
    'editor'
  );

  await ensureUser(
    orgId,
    process.env.SEED_VIEWER_USERNAME.trim(),
    process.env.SEED_VIEWER_PASSWORD,
    'viewer'
  );

  const seedServices = [
    {
      key: 'food',
      name: 'Demo Food Assistance',
      description: 'Provides food assistance to community members.'
    },
    {
      key: 'education',
      name: 'Demo Education Support',
      description: 'Provides educational resources and workshops.'
    },
    {
      key: 'community',
      name: 'Demo Community Outreach',
      description: 'Connects residents with community resources.'
    }
  ];

  const serviceIds = [];

  for (const item of seedServices) {
    const id = stableId(orgId, `service:${item.key}`);

    const record = await ensureRecord(
      services,
      { _id: id, org: orgId },
      {
        _id: id,
        org: orgId,
        name: item.name,
        description: item.description,
        status: 'Active'
      },
      item.name
    );

    serviceIds.push(record._id);
  }

  const seedClients = [
    {
      firstName: 'DemoAlex',
      lastName: 'Johnson',
      zip: '77004'
    },
    {
      firstName: 'DemoTaylor',
      lastName: 'Smith',
      zip: '77005'
    },
    {
      firstName: 'DemoJordan',
      lastName: 'Lee',
      zip: '77004'
    },
    {
      firstName: 'DemoMorgan',
      lastName: 'Brown',
      zip: '77006'
    },
    {
      firstName: 'DemoCasey',
      lastName: 'Wilson',
      zip: '77005'
    }
  ];

  const clientIds = [];

  for (let i = 0; i < seedClients.length; i++) {
    const item = seedClients[i];
    const id = stableId(orgId, `client:${i}`);

    const record = await ensureRecord(
      clients,
      { _id: id, orgs: orgId },
      {
        _id: id,
        firstName: item.firstName,
        lastName: item.lastName,
        email: `demo.client${i + 1}@example.com`,
        phoneNumber: {
          primary: `71355501${String(i).padStart(2, '0')}`
        },
        address: {
          line1: `${100 + i} Demo Street`,
          city: 'Houston',
          county: 'Harris',
          zip: item.zip
        },
        orgs: [orgId]
      },
      `${item.firstName} ${item.lastName}`
    );

    clientIds.push(record._id);
  }

  const seedEvents = [
    {
      key: 'food',
      name: 'Demo Food Distribution',
      description: 'Community food distribution event.',
      service: serviceIds[0],
      offset: -14
    },
    {
      key: 'education',
      name: 'Demo Education Workshop',
      description: 'Educational workshop for community members.',
      service: serviceIds[1],
      offset: -7
    },
    {
      key: 'community',
      name: 'Demo Community Resource Fair',
      description: 'Community outreach and resource fair.',
      service: serviceIds[2],
      offset: 14
    }
  ];

  const eventIds = [];

  for (const item of seedEvents) {
    const id = stableId(orgId, `event:${item.key}`);

    const date = new Date();
    date.setUTCDate(date.getUTCDate() + item.offset);
    date.setUTCHours(12, 0, 0, 0);

    const record = await ensureRecord(
      events,
      { _id: id, org: orgId },
      {
        _id: id,
        org: orgId,
        name: item.name,
        description: item.description,
        date,
        services: [item.service],
        attendees: [],
        address: {
          line1: '200 Demo Street',
          city: 'Houston',
          county: 'Harris',
          zip: '77004'
        }
      },
      item.name
    );

    eventIds.push(record._id);
  }

  const registrations = [
    [eventIds[0], clientIds[0]],
    [eventIds[0], clientIds[1]],
    [eventIds[1], clientIds[2]],
    [eventIds[1], clientIds[3]]
  ];

  for (const [eventId, clientId] of registrations) {
    const result = await events.updateOne(
      { _id: eventId, org: orgId },
      {
        $addToSet: {
          attendees: clientId
        }
      }
    );

    if (result.matchedCount !== 1) {
      throw new Error('Seed registration event not found');
    }

    if (result.modifiedCount === 1) {
      summary.created++;
      console.log('CREATED | Demo registration');
    } else {
      summary.existing++;
      console.log('EXISTS | Demo registration');
    }
  }

  console.log('\n===== DATABASE INITIALIZATION SUMMARY =====');
  console.log(`Created: ${summary.created}`);
  console.log(`Existing: ${summary.existing}`);
  console.log(`Updated: ${summary.updated}`);
  console.log('Deleted: 0');
  console.log('DATABASE INITIALIZATION COMPLETE');
}

main()
  .catch(error => {
    if (error.code === 11000) {
      console.error(
        'Database initialization failed: duplicate record or index conflict.'
      );
    } else if (
      error.name === 'MongoServerSelectionError' ||
      error.name === 'MongoNetworkError'
    ) {
      console.error(
        'Database initialization failed: database connection unavailable.'
      );
    } else if (
      error.message.startsWith('Missing required configuration:') ||
      error.message.startsWith('ORG_ID must') ||
      error.message.startsWith('MONGO_URL must') ||
      error.message.startsWith('PORT must') ||
      error.message.startsWith('CORS_ORIGIN must') ||
      error.message.startsWith('Editor and viewer usernames')
    ) {
      console.error(error.message);
    } else {
      console.error(
        'Database initialization failed. Check configuration, database permissions and schema compatibility.'
      );
    }

    process.exitCode = 1;
  })
  .finally(async () => {
    await mongoose.disconnect();
  });
