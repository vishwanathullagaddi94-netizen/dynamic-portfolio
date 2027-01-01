# Dynamic Personal Portfolio

A responsive student portfolio with an authenticated content dashboard, JSON storage, and REST API.

## Setup
1. Install Node.js 18+.
2. In this folder run `npm install`.
3. Set environment variables `ADMIN_PASSWORD` (a strong password) and `SESSION_SECRET` (a long random secret).
   - macOS/Linux: `ADMIN_PASSWORD='your-strong-password' SESSION_SECRET='your-long-random-secret' npm start`
   - Windows PowerShell: `$env:ADMIN_PASSWORD='your-strong-password'; $env:SESSION_SECRET='your-long-random-secret'; npm start`
4. Open `http://localhost:3000` for the public site and `http://localhost:3000/admin` for the dashboard.
5. Sign in and update your sample content. Reload the public page to view changes.

## Architecture
Browser portfolio and admin dashboard -> Express JSON REST API -> shared `data/portfolio.json` file. Edits use an in-process write queue and atomic file rename.

## API
| Method | Path | Description |
| --- | --- | --- |
| GET | /api/profile | Public profile |
| PUT | /api/profile | Edit profile (login required) |
| GET | /api/achievements | Public achievements |
| GET | /api/projects | List projects |
| POST | /api/projects | Create project (login required) |
| PUT | /api/projects/:id | Update project (login required) |
| DELETE | /api/projects/:id | Delete project (login required) |
| GET | /api/skills | List skills |
| POST | /api/skills | Create skill (login required) |
| PUT | /api/skills/:id | Update skill (login required) |
| DELETE | /api/skills/:id | Delete skill (login required) |
| GET | /api/auth | Check login state |
| POST | /api/login | Authenticate with JSON `{ "password": "..." }` |
| POST | /api/logout | End session |

Requests and responses use JSON. Invalid input returns 400, unauthenticated edits 401, missing items 404, server errors 500.

## Deployment and submission
Push this folder to a GitHub repository, then deploy to a Node.js hosting service that provides **persistent writable disk storage**. Configure `ADMIN_PASSWORD`, `SESSION_SECRET`, and `NODE_ENV=production`; use HTTPS. Submit the public URL, `/admin` route, GitHub link, and screenshots showing before/after edits. Hosting and GitHub publishing are not included in this download.

## Known limitations
- File storage is suitable for a single server process, not multiple instances or ephemeral hosts.
- The session store is in memory; login sessions are lost on server restart and not suitable for multi-instance production.
- This starter has no rate limiting, CSRF token protection, image upload, or achievement editing.
- Profile and achievements initially contain sample data. Achievement entries can be edited in JSON only.
- Production deployment should add a persistent session store, CSRF protection, login rate limiting, backups, and appropriate monitoring.
app.set('trust proxy', 1);
