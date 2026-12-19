# System Admin frontend demo

The System Admin panel is available at `/system-admin` and is a frontend-only
prototype. It uses sample organizations, users, registration requests,
announcements, notifications, activity events, analytics, and settings. Page
actions update local React state only; no System Admin data API is called, and
changes reset when the page is reloaded.

## Demo sign-in

Use the existing landing-page login form with:

- Email: `platform.admin@onexhr.demo`
- Password: `Admin@123`

This credential creates a browser-only demo session. It is not authentication
and must not be used for a deployed or production system. Other HRMS roles
continue through their existing sign-in flow.

## Demo capabilities

- Review sample registration requests, inspect details, and change statuses.
- Add organizations and users, and activate or suspend existing records.
- Draft/publish announcements and create sample global notifications.
- Browse sample analytics and filter/export activity history.
- Edit demo platform preferences in the Settings page.

All records are illustrative and are not connected to production workspaces or
users. Backend APIs and server-side authorization must be implemented before
this panel is used for real administration.
