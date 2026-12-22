# AnnaSetu

AnnaSetu lets donors post surplus food, NGOs claim it, and volunteers collect and deliver it.

> **Status:** folder structure and packages only. The source and config files are empty placeholders, so the apps do not run yet.

## Tech stack

| Part | Use |
| --- | --- |
| Frontend | Angular 22, Angular Material, TypeScript, CSS |
| Backend | Node.js, Express 5, JavaScript (CommonJS) |
| Database | MongoDB Atlas, Mongoose |
| Login | `jsonwebtoken`, `bcryptjs` |

## Install

You need Node.js 22.22.3+, 24.15+ or 26+, and a MongoDB Atlas connection string.

```bash
cd server
npm install

cd ../client
npm install
```

## Environment file

Create `server/.env` with these values. Never commit it.

```text
PORT=3000
MONGO_URI=your_atlas_connection_string
JWT_SECRET=a_long_random_string
CLIENT_URL=http://localhost:4200
```

## Run

These commands work once the source and config files are written.

| Folder | Command | Address |
| --- | --- | --- |
| `server` | `npx nodemon server.js` | http://localhost:3000/api |
| `client` | `npm start` | http://localhost:4200 |

Run `node seed.js` in `server` to add sample data.

## Folder structure

```text
client/src/app/
  pages/          one folder per page
  components/     shared parts, such as navbar and food card
  services/       API calls and login helpers
server/
  models/         database schemas
  routes/         API endpoints and their logic
  middleware/     login checks and error handling
  server.js       starts the server and connects the database
  seed.js         adds sample data
docs/             project documents
```

See [build_plan.md](build_plan.md) for file owners, API endpoints, database design and the weekly plan.
