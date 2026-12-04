# Data Platform - Sprint 3

## Project Overview

This project is a web-based data management platform for managing clients, events, services, and event attendance.

## Technologies

- Frontend: Vue 3, Composition API, Vite
- Backend: Node.js, Express.js
- Database: MongoDB Atlas
- Authentication: JWT and bcrypt
- Version Control: Git and GitHub

## Environment Configuration

Install Node.js and npm before running the application.

Place the actual environment files in the following locations:

- backend/.env
- frontend/.env

The actual environment files are provided separately through the private Canvas submission.

Use backend/.env.example and frontend/.env.example as configuration references.

MongoDB Atlas must allow the network connection and database user. The configured organization must exist in the database.

Do not commit actual .env files or database credentials to GitHub.

## Backend Deployment

Open a terminal in the project root and run:

    cd backend
    npm ci
    npm start

Expected output:

    Server listening on port 3000
    Database connection Success!

## Frontend Deployment

Open a second terminal in the project root and run:

    cd frontend
    npm ci
    npm run dev

Open http://localhost:5173 in a web browser.

The frontend communicates with the backend at http://localhost:3000.

## Test Accounts

| Username | Password | Role |
| --- | --- | --- |
| admin | admin | Editor |
| user | user | Viewer |

The admin account can create, read, update, and delete records.

The user account can view and search records but cannot modify them.

These accounts are for course demonstration only and should not be used in production.

## System Features

- User authentication and logout
- Role-based access control
- Client management
- Event management
- Service management
- Event registration and deregistration
- Search and detail views
- Dashboard and attendance statistics

## Integration Testing

The following tests were completed during Sprint 3:

| Test | Result |
| --- | --- |
| Remote MongoDB Atlas connection | Passed |
| Backend server startup | Passed |
| Frontend and backend communication | Passed |
| Admin login | Passed |
| User login | Passed |
| Client CRUD operations | Passed |
| Event CRUD operations | Passed |
| Service CRUD operations | Passed |
| Client, event, and service search | Passed |
| Event registration and deregistration | Passed |
| Dashboard display | Passed |
| Viewer interface restrictions | Passed |
| Unauthorized viewer update request (HTTP 403) | Passed |
| Event description creation and storage | Passed |
| Session restoration after page refresh | Passed |

Temporary demonstration records were used for integration testing.

## Production Build

To build the frontend:

    cd frontend
    npm run build

The generated production files are located in frontend/dist.

## Troubleshooting

- Check the environment files if the database connection fails.
- Verify MongoDB Atlas network access and database credentials.
- Make sure the backend is running on port 3000.
- Verify VITE_ROOT_API in the frontend environment file.
- Restart the servers after changing environment variables.

## Additional Documentation

See Project-README.md for project background and frontend/STUDENT-TASKS.md for the original task list.

## Known Limitations

The current dependencies have known npm audit warnings.
Major dependency upgrades were deferred to maintain compatibility
with the course project. This application is intended for local
course demonstration, not public production deployment.

## Database Initialization (D1)

The backend includes an idempotent database initialization script.
It prepares the configured MongoDB database for local deployment
and course grading without deleting existing records.

### Required Environment Variables

Configure backend/.env using backend/.env.example as a reference.

| Variable | Purpose |
| --- | --- |
| MONGO_URL | MongoDB connection string |
| PORT | Backend port, normally 3000 |
| ORG_ID | Organization MongoDB ObjectId |
| JWT_SECRET | JWT signing secret |
| CORS_ORIGIN | Allowed frontend origin |
| SEED_EDITOR_USERNAME | admin |
| SEED_EDITOR_PASSWORD | admin |
| SEED_VIEWER_USERNAME | user |
| SEED_VIEWER_PASSWORD | user |

Keep the real .env file private. Do not commit database credentials
or JWT secrets to GitHub.

The demonstration credentials are intended only for this
course project and should not be used in production.

### Initialize the Database

Run the following commands from the repository root:

    cd backend
    npm ci
    npm run db:init
    npm start

Verify the target database before running initialization.

The initialization script performs the following operations:

- Validates required environment variables.
- Creates the organization matching ORG_ID if needed.
- Creates editor and viewer accounts with bcrypt password hashes.
- Ensures the demonstration accounts have the configured roles and passwords.
- Creates five sample clients, three services, and three events.
- Creates four sample event registrations.
- Creates seven database indexes.
- Uses deterministic record IDs and $addToSet to prevent duplicates.
- Preserves existing business records without deleting them.
- Prints a summary and returns a nonzero exit code on failure.

### Database Initialization Test Results

The script was tested using a separate empty MongoDB Atlas
database named cis3339_sprint3_seed_test.

| Verification | Result |
| --- | --- |
| First initialization | 18 items created |
| Second initialization | 0 created, 18 existing |
| Existing record comparison | All record hashes unchanged |
| Records deleted | 0 |
| Account, relationship and index verification | 27/27 passed |
| Invalid configuration tests | 10/10 passed |
| Isolated backend HTTP integration tests | 23/23 passed |

The 18 initialized items consist of 14 database documents
and four event registration relationships.

HTTP integration tests verified both demonstration accounts,
organization-scoped data access, viewer mutation restrictions,
health status, and dashboard API responses.

The temporary test backend used port 3001 and was stopped
after testing. The original backend configuration was preserved.

### Troubleshooting

- Connection failure: verify the MongoDB connection string,
  Atlas network access, and database permissions.
- Invalid configuration: check all required environment variables.
- Duplicate account or index conflict: review existing records.
  The script does not automatically delete duplicates.
- Authentication failure: verify the configured seed credentials
  and initialize the intended demonstration database.

<!-- SPRINT3-FINAL-START -->

# Sprint 3 - Final Deployment and Testing Guide

## Project Overview

The Community Center Management System manages clients,
events, services, and event registrations.

Technology: MongoDB Atlas, Express.js, Vue 3 Composition API,
Node.js, Pinia, Vue Router, Axios, Tailwind CSS, and Chart.js.

## Repository

https://github.com/QB1111/CIS-3339-Project

Branch: sprint2/composition-api-migration

## Prerequisites

- Node.js 22 or later
- npm and Git
- MongoDB Atlas database access
- Backend and frontend environment files

## Installation

Clone the repository:

    git clone -b sprint2/composition-api-migration https://github.com/QB1111/CIS-3339-Project.git
    cd CIS-3339-Project

## Backend Configuration

Create backend/.env using the private configuration
provided separately for grading.

Required environment variables:

    MONGO_URL=<MongoDB connection string>
    PORT=3000
    ORG_ID=<organization ObjectId>
    JWT_SECRET=<private signing secret>
    CORS_ORIGIN=http://localhost:5173
    SEED_VIEWER_USERNAME=user
    SEED_VIEWER_PASSWORD=user
    SEED_EDITOR_USERNAME=admin
    SEED_EDITOR_PASSWORD=admin

Run the following commands from the project root:

    cd backend
    npm ci
    npm run db:init
    npm start

Database initialization is idempotent and creates the
required organization, accounts, sample records,
registrations, and indexes without deleting business records.

Backend: http://localhost:3000

Health check: http://localhost:3000/health

## Frontend Configuration

Create frontend/.env with:

    VITE_ROOT_API=http://localhost:3000

Open another terminal from the project root:

    cd frontend
    npm ci
    npm run build
    npm run serve -- --host localhost --port 5173 --strictPort

Application: http://localhost:5173

The final demonstration uses the production build.
The development server is available through npm run dev.

## Demo Accounts

| Username | Password | Role |
|---|---|---|
| admin | admin | Editor |
| user | user | Viewer |

Editors can manage records and registrations.
Viewers have read-only access to permitted records.

## Main Features

- JWT authentication and session restoration
- Editor and viewer authorization
- Organization-scoped database queries
- Client, event, and service management
- Registration and deregistration
- Duplicate registration prevention
- Dashboard charts and summary tables
- Reusable DataTable and SearchBar components
- Sorting and pagination
- Loading, empty, and error states
- Deletion confirmation dialogs
- Responsive layout and keyboard navigation
- Centralized API error handling
- Database health monitoring
- Production build and SPA route fallback

## Automated Testing

Frontend commands:

    cd frontend
    npm run lint -- --max-warnings 0
    npm test
    npm run build

Backend commands:

    cd backend
    npm test
    npm run test:integration

Run each group of commands from the project root.

Integration tests require MongoDB access with permission
to create and remove an isolated temporary database.

The tests use a randomly named database, a separate
backend on port 3099, and temporary authentication tokens.
The temporary database is removed after testing.

## Recorded Test Results

| Test category | Passed | Failed |
|---|---:|---:|
| Frontend automated tests | 23 | 0 |
| Backend security unit tests | 12 | 0 |
| Registration integration tests | 11 | 0 |
| Production environment checks | 28 | 0 |
| Manual browser functional checks | 11 | 0 |
| Accessibility audit scenarios | 13 | 0 |
| Total recorded checks | 98 | 0 |

The integration count includes the parent test.
These are cumulative results from different development
stages, not a single test run.

Integration tests covered registration, deregistration,
duplicate prevention, viewer restrictions, missing records,
organization isolation, and foreign record preservation.

## Accessibility

Playwright, Chromium, and axe-core were used to audit
13 scenarios covering login, dashboard, list pages,
creation forms, detail pages, the 404 page,
and the mobile dashboard.

Late-stage audits identified three issues:

- Missing service name accessible label
- Invalid event selector ARIA reference
- Insufficient placeholder color contrast

All three issues were corrected.
The corresponding final audits reported zero violations
and zero execution errors.

The mobile dashboard had no horizontal overflow
at a viewport width of 375 pixels.

A complete pre-development baseline and comprehensive
manual accessibility audit were not performed.
These results do not establish full WCAG compliance.

## Continuous Integration

GitHub Actions runs frontend linting, automated tests,
production build verification, and backend unit tests.

Workflow: .github/workflows/sprint3-ci.yml

The first Sprint 3 CI run passed.
Database integration tests run separately because
they require private database configuration.

## Deployment Notes

For external hosting, deploy the backend to a Node.js
host and serve the frontend dist directory.

Configure CORS_ORIGIN for the actual frontend origin
and VITE_ROOT_API before building the frontend.

Configure SPA fallback to index.html.

The verified deployment is the locally served
production build connected to MongoDB Atlas.
Public hosting has not been verified.

## Known Limitations

- Demo credentials must be replaced before public use.
- Dependency security warnings require further review.
- Mongoose reports a strictQuery deprecation warning.
- Automated accessibility testing is not a complete audit.
- Cross-collection concurrency races are not fully eliminated.

## Submission

Source code is maintained in the existing GitHub repository.

Private environment files and the presentation recording
are submitted separately through the course submission process.

Real database credentials and JWT secrets must not be
committed to GitHub.

<!-- SPRINT3-FINAL-END -->
