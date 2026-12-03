# Data Platform Frontend

This project uses Vue 3, Vite, TailwindCSS,
Vuelidate, and Pinia.

The frontend communicates with the Node.js and
Express backend through REST API endpoints.

## Project Setup

Install the required dependencies:

```bash
npm ci
```

## Environment Configuration

Create a `.env` file in the frontend directory.
Use `.env.example` as a reference.

```env
VITE_ROOT_API=http://localhost:3000
```

Make sure the backend is running on port 3000
before starting the frontend.

## Run the Frontend

```bash
npm run dev
```

Open http://localhost:5173 in your web browser.

## Test Accounts

| Username | Password | Role |
| --- | --- | --- |
| admin | admin | Editor |
| user | user | Viewer |

The admin account can create, view, update,
and delete records.

The viewer account has read-only access.

These accounts are intended for course
demonstration and testing.

## Main Features

- User login and logout
- Role-based access control
- Dashboard and data visualization
- Client management
- Event management
- Service management
- Search and filter records
- Client event registration and deregistration
- Session restoration after page refresh
- Protected routes

## Integration Testing

The following features were successfully tested
during Sprint 3:

- Frontend and backend communication
- Admin and viewer login
- Client, event, and service CRUD operations
- Search functionality
- Event registration and deregistration
- Viewer access restrictions
- Session restoration after page refresh
- Protected route access after logout

## Production Build

```bash
npm run build
```

The compiled frontend files are generated in
the `dist` directory.

The production build was completed successfully
during Sprint 3 testing.

## Troubleshooting

If the frontend cannot connect to the backend:

1. Make sure the backend is running.
2. Check VITE_ROOT_API in the frontend .env file.
3. Confirm that the backend is using port 3000.
4. Restart the frontend after changing the .env file.

For complete deployment instructions, database
configuration, and known limitations, see the
[main project README](../README.md).
