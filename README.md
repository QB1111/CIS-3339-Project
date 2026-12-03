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
