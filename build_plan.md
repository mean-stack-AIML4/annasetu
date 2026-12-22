# AnnaSetu: project build plan

Dec 22, 2026

## Overview

AnnaSetu lets donors post surplus food, NGOs claim it, and volunteers collect and deliver it. Five builders and one supervisor complete it in eight weeks.

**Repo:** `annasetu`

**The main journey:**

1. A donor posts food with a city, pickup address and safe-until time.
2. An approved NGO in that city finds the food and claims it.
3. The NGO assigns one of its volunteers, and the app creates an OTP.
4. The donor shows the OTP to the volunteer, who enters it to confirm pickup.
5. The volunteer marks the food as delivered.

**Kept simple on purpose:** search uses the city instead of a map. Pages refresh instead of using live alerts. Expiry is worked out from the time instead of a background job.

**Not included:** maps, photo upload, live alerts, email, payments and a mobile app. Add these only after week 6, and only if everything else works.

## Team roles

Each builder owns one feature from API to screen. The supervisor reviews and merges all work.

| Role | Name | Feature |
| --- | --- | --- |
| Supervisor |  | Reviews pull requests, runs weekly checks, approves shared file changes |
| M1 |  | Project setup, login, registration and profile |
| M2 |  | Donor side: post, edit, cancel and track food |
| M3 |  | NGO side: find, claim and release food |
| M4 |  | Volunteers, assignment, OTP pickup and delivery |
| M5 |  | Admin, reports, seed data and deployment |

Put a strong coder on M1, because everyone depends on login in week 2. M4 has the most endpoints, so give it to another strong coder.

## Tech stack and architecture

The Angular app calls the Express API, and only the API talks to MongoDB. There is one frontend, one backend and one database.

**Request flow:** Angular page → service → Express route → middleware → route handler → Mongoose model → MongoDB

| Part | Use | Notes |
| --- | --- | --- |
| Frontend | Angular, HTML, CSS | Standalone components and reactive forms |
| UI library | Angular Material | Material UI (MUI) is for React; this is the Angular version |
| Frontend language | TypeScript | Angular requires it; it is JavaScript with types |
| Backend | Node.js, Express 5, JavaScript | CommonJS `require` syntax |
| Database | MongoDB Atlas, Mongoose | The M in MEAN |
| Login | `jsonwebtoken`, `bcryptjs` | Token lasts one day |
| Other packages | `cors`, `dotenv`, `nodemon` | `nodemon` is for development only |
| API testing | Postman | One shared collection |

### Setup commands

```bash
mkdir annasetu && cd annasetu
git init

npx @angular/cli new client --style=css --ssr=false --skip-git
cd client
npx ng add @angular/material
cd ..

mkdir server && cd server
npm init -y
npm install express@5 mongoose jsonwebtoken bcryptjs cors dotenv
npm install -D nodemon
```

### Environment file

Copy `server/.env.example` to `server/.env` and fill it in. Never commit `.env`.

```text
PORT=3000
MONGO_URI=your_atlas_connection_string
JWT_SECRET=a_long_random_string
CLIENT_URL=http://localhost:4200
```

### Folder structure

```text
annasetu/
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
  docs/
  README.md
```

## Work split by files

Every file has one owner. Anyone who needs to change another person’s file asks that owner first.

Each page or component folder holds its own `.ts`, `.html` and `.css` files.

### M1: setup and login

| Side | Files |
| --- | --- |
| Server | `server.js`, `models/User.js`, `routes/auth.routes.js` |
| Server | `middleware/auth.js` (login, role and approval checks), `middleware/error.js` (`AppError` and `errorHandler`) |
| Client | `app.routes.ts`, `app.config.ts`, `components/navbar/` |
| Client | `pages/home/`, `pages/login/`, `pages/register/`, `pages/profile/` |
| Client | `services/auth.service.ts`, `services/auth.guard.ts`, `services/auth.interceptor.ts` |

### M2: donations

| Side | Files |
| --- | --- |
| Server | `models/Donation.js`, `routes/donation.routes.js` |
| Client | `pages/donor-dashboard/`, `pages/donation-form/`, `pages/donation-details/` |
| Client | `components/status-chip/`, `services/donation.service.ts` |

### M3: finding and claiming food

| Side | Files |
| --- | --- |
| Server | `routes/ngo.routes.js` |
| Client | `pages/food-list/`, `pages/food-details/`, `pages/my-claims/` |
| Client | `components/food-card/`, `services/ngo.service.ts` |
| Client | `src/styles.css` and the Material theme, shared by all pages |

### M4: volunteers and pickups

| Side | Files |
| --- | --- |
| Server | `routes/volunteer.routes.js`, `routes/pickup.routes.js` (includes OTP creation) |
| Client | `pages/volunteers/`, `pages/my-pickups/`, `pages/pickup-details/` |
| Client | `components/assign-dialog/`, `services/volunteer.service.ts`, `services/pickup.service.ts` |

### M5: admin and reports

| Side | Files |
| --- | --- |
| Server | `models/Report.js`, `routes/admin.routes.js`, `routes/report.routes.js`, `seed.js` |
| Client | `pages/admin-dashboard/`, `pages/admin-users/`, `pages/admin-donations/`, `pages/admin-reports/` |
| Client | `components/report-dialog/`, `services/admin.service.ts`, `services/report.service.ts` |
| Docs | `README.md`, `docs/` |

**Shared files:** `server.js`, `app.routes.ts`, `User.js` and `Donation.js` affect everyone. Changes to them need the supervisor’s approval.

## Database design

The database has three collections: `users`, `donations` and `reports`. One donation document holds its whole journey, so there is no separate pickup collection.

*Diagram: Food is delivered only if every step beats the safe-until time (Donation status flow)*

+ Available
+ Claimed
+ Picked up
+ Delivered
+ Cancelled
+ Expired
+ safe-until time passes
+ Available → Claimed: claim
+ Claimed → Picked up: OTP
+ Picked up → Delivered: confirm
+ Claimed → Available: NGO releases claim
+ Available → Cancelled: donor cancels
+ Picked up → Expired

`expired` is never saved in the database. A helper method in `Donation.js` returns it when `safeUntil` has passed and the food is still available, claimed or picked up. If food expires after pickup, the volunteer must discard it.

### `users`

| Field | Type | Rules |
| --- | --- | --- |
| `name` | String | Required; person or organisation name |
| `email` | String | Required, unique, lowercase |
| `password` | String | Required, hashed, never returned |
| `phone` | String | Required, 10 digits |
| `role` | String | `donor`, `ngo`, `volunteer` or `admin` |
| `city` | String | Required, lowercase, picked from a fixed list |
| `address` | String | Required for donors and NGOs |
| `status` | String | `pending`, `approved` or `blocked`; default `pending` |
| `ngoId` | ObjectId → users | Volunteers only |

### `donations`

| Field | Type | Rules |
| --- | --- | --- |
| `donorId` | ObjectId → users | Required, taken from the token |
| `foodName` | String | Required |
| `foodType` | String | `veg` or `non-veg` |
| `servings` | Number | Required, at least 1 |
| `cookedAt` | Date | Required, not in the future |
| `safeUntil` | Date | Required, in the future and after `cookedAt` |
| `city` | String | Required, same list as users |
| `address` | String | Required; hidden until the food is claimed |
| `note` | String | Optional, up to 300 characters |
| `status` | String | `available`, `claimed`, `picked_up`, `delivered` or `cancelled` |
| `ngoId` | ObjectId → users | Set when claimed |
| `volunteerId` | ObjectId → users | Set when assigned |
| `otp` | String | 6 digits; only the donor can see it |
| `otpAttempts` | Number | Default 0, locked at 5 |
| `claimedAt`, `pickedUpAt`, `deliveredAt` | Date | Set at each step |

### `reports`

| Field | Type | Rules |
| --- | --- | --- |
| `donationId` | ObjectId → donations | Required |
| `userId` | ObjectId → users | Required, taken from the token |
| `reason` | String | `food_quality`, `no_show`, `wrong_details` or `other` |
| `message` | String | Required, up to 500 characters |
| `status` | String | `open` or `resolved`; default `open` |
| `adminNote` | String | Optional |

All three use Mongoose `timestamps: true`. Add one extra index on `donations`: `{ city: 1, status: 1, safeUntil: 1 }`.

### Rules the server must enforce

1. Public registration accepts only `donor` and `ngo`. The seed script creates the admin.
2. Donors and NGOs stay `pending` until an admin approves them. Pending users can log in but cannot post or claim.
3. Users can change only their own records. Take user IDs from the token, never from the request body.
4. Claim, assign, pickup and delivery all check that `safeUntil` has not passed.
5. Only the donor who posted the food can see the OTP.
6. Claiming is one database update, so two NGOs cannot claim the same food.

```javascript
const now = new Date();

const donation = await Donation.findOneAndUpdate(
  { _id: req.params.id, status: 'available', safeUntil: { $gt: now } },
  { $set: { status: 'claimed', ngoId: req.user._id, claimedAt: now } },
  { new: true }
);

if (!donation) {
  throw new AppError(409, 'This food is no longer available');
}
```

## API endpoints

The backend has 31 endpoints. The local base URL is `http://localhost:3000/api`, so login is `http://localhost:3000/api/auth/login`.

Protected endpoints need the header `Authorization: Bearer <token>`. Request bodies are JSON.

### Mounting routes in `server.js`

```javascript
app.get('/api/health', (req, res) => {
  res.json({ success: true, message: 'OK', data: null });
});

app.use('/api/auth', require('./routes/auth.routes'));
app.use('/api/donations', require('./routes/donation.routes'));
app.use('/api/ngo', require('./routes/ngo.routes'));
app.use('/api/volunteers', require('./routes/volunteer.routes'));
app.use('/api/pickups', require('./routes/pickup.routes'));
app.use('/api/reports', require('./routes/report.routes'));
app.use('/api/admin', require('./routes/admin.routes'));

app.use(errorHandler);
```

### M1: `/api/auth`

M1 also builds `GET /api/health`.

| Endpoint | Access | Send | Result |
| --- | --- | --- | --- |
| `POST /api/auth/register` | Public | `name, email, password, phone, role, city, address` | Creates a pending user |
| `POST /api/auth/login` | Public | `email, password` | Returns `token` and `user` |
| `GET /api/auth/me` | Any user | – | Returns own profile |
| `PATCH /api/auth/me` | Any user | `name, phone, city, address` | Updates own profile |
| `PATCH /api/auth/password` | Any user | `currentPassword, newPassword` | Changes password |

### M2: `/api/donations`

| Endpoint | Access | Send | Result |
| --- | --- | --- | --- |
| `POST /api/donations` | Approved donor | `foodName, foodType, servings, cookedAt, safeUntil, city, address, note` | Creates a donation |
| `GET /api/donations?status=` | Donor | – | Lists own donations |
| `GET /api/donations/:id` | Donor who owns it | – | Returns details, volunteer and OTP |
| `PUT /api/donations/:id` | Donor who owns it | Same as create | Edits only while available |
| `PATCH /api/donations/:id/cancel` | Donor who owns it | – | Cancels only while available |

### M3: `/api/ngo`

| Endpoint | Access | Send | Result |
| --- | --- | --- | --- |
| `GET /api/ngo/food?city=&foodType=&minServings=` | Approved NGO | – | Lists available, unexpired food |
| `GET /api/ngo/food/:id` | Approved NGO | – | Returns details; address and phone only if claimed by this NGO |
| `POST /api/ngo/food/:id/claim` | Approved NGO | – | Claims it, or returns 409 |
| `POST /api/ngo/food/:id/release` | NGO that claimed it | – | Releases it before pickup; clears NGO, volunteer and OTP |
| `GET /api/ngo/claims?status=` | NGO | – | Lists own claims |

The city filter defaults to the NGO’s own city.

### M4: `/api/volunteers` and `/api/pickups`

| Endpoint | Access | Send | Result |
| --- | --- | --- | --- |
| `POST /api/volunteers` | Approved NGO | `name, email, password, phone` | Creates an approved volunteer |
| `GET /api/volunteers` | NGO | – | Lists own volunteers |
| `PATCH /api/volunteers/:id/status` | NGO of that volunteer | `status` | Sets `approved` or `blocked` |
| `PATCH /api/pickups/:donationId/assign` | NGO that claimed it | `volunteerId` | Assigns, creates a new OTP and resets attempts |
| `GET /api/pickups` | Volunteer | – | Lists own pickups |
| `GET /api/pickups/:donationId` | Assigned volunteer | – | Returns address and donor phone, never the OTP |
| `POST /api/pickups/:donationId/verify-otp` | Assigned volunteer | `otp` | Sets status to `picked_up` |
| `POST /api/pickups/:donationId/deliver` | Assigned volunteer | – | Sets status to `delivered` |

New volunteers copy the NGO’s city. After five wrong OTPs, the NGO assigns the volunteer again to create a new one.

### M5: `/api/admin` and `/api/reports`

| Endpoint | Access | Send | Result |
| --- | --- | --- | --- |
| `POST /api/reports` | Donor, NGO or volunteer on that donation | `donationId, reason, message` | Creates a report |
| `GET /api/admin/stats` | Admin | – | Totals by role and status, plus servings delivered |
| `GET /api/admin/users?role=&status=` | Admin | – | Lists users |
| `PATCH /api/admin/users/:id/status` | Admin | `status` | Approves or blocks a user |
| `GET /api/admin/donations?status=&city=` | Admin | – | Lists all donations, without OTPs |
| `GET /api/admin/reports?status=` | Admin | – | Lists reports |
| `PATCH /api/admin/reports/:id` | Admin | `status, adminNote` | Resolves a report |

### Response format

Every endpoint returns the same three fields:

```json
{
  "success": true,
  "message": "Food claimed",
  "data": { "_id": "...", "status": "claimed" }
}
```

| Code | Use it when |
| --- | --- |
| 200 / 201 | Request worked / new record created |
| 400 | Input is missing or invalid, or the OTP is wrong |
| 401 | Not logged in, wrong password or expired token |
| 403 | Wrong role, not approved, blocked or not the owner |
| 404 | Record does not exist |
| 409 | Email already used, or the status does not allow this action |
| 429 | OTP is locked after five wrong attempts |

## Angular routes

The frontend has 18 routes using 17 page folders. Local addresses start with `http://localhost:4200`.

| URL | Page folder | Access | Owner |
| --- | --- | --- | --- |
| `/` | `home` | Public | M1 |
| `/login` | `login` | Public | M1 |
| `/register` | `register` | Public | M1 |
| `/profile` | `profile` | Any user | M1 |
| `/donor` | `donor-dashboard` | Donor | M2 |
| `/donor/donations/new` | `donation-form` | Donor | M2 |
| `/donor/donations/:id/edit` | `donation-form` | Donor | M2 |
| `/donor/donations/:id` | `donation-details` | Donor | M2 |
| `/ngo/food` | `food-list` | NGO | M3 |
| `/ngo/food/:id` | `food-details` | NGO | M3 |
| `/ngo/claims` | `my-claims` | NGO | M3 |
| `/ngo/volunteers` | `volunteers` | NGO | M4 |
| `/volunteer/pickups` | `my-pickups` | Volunteer | M4 |
| `/volunteer/pickups/:id` | `pickup-details` | Volunteer | M4 |
| `/admin` | `admin-dashboard` | Admin | M5 |
| `/admin/users` | `admin-users` | Admin | M5 |
| `/admin/donations` | `admin-donations` | Admin | M5 |
| `/admin/reports` | `admin-reports` | Admin | M5 |

- Place `/donor/donations/new` above `/donor/donations/:id`, or Angular reads `new` as an ID.
- After login, send each role to its first page in this table.
- Send unknown URLs to `/`.
- M3’s `my-claims` page opens M4’s `assign-dialog`. M5’s `report-dialog` opens from the donation, claim and pickup pages.

## Eight-week build plan

The full donation journey works by the end of week 5. Week 6 finishes admin and polish, and weeks 7 and 8 are for testing and submission.

### Week 1: Setup

**Result:** both apps run on every builder’s laptop.

- [ ] **M1:** repo, `server.js` with database connection, `error.js`, `User.js` and Angular app
- [ ] **M2:** `Donation.js` with its expiry helper, and the donation form layout
- [ ] **M3:** Material theme, `food-card` and the food list layout with sample data
- [ ] **M4:** volunteer page and pickup list layouts with sample data
- [ ] **M5:** `Report.js`, admin page layouts and `seed.js` with one user per role

### Week 2: Login and first APIs

**Result:** every role can log in and reach its own page.

- [ ] **M1:** register, login and `me` APIs, `auth.js`, login page, `auth.guard.ts` and `auth.interceptor.ts`
- [ ] **M2:** create and list donation APIs
- [ ] **M3:** food list API with city filter
- [ ] **M4:** volunteer create, list and status APIs
- [ ] **M5:** admin user list and status APIs

### Week 3: Donor and admin screens

**Result:** an admin approves a donor, and the donor posts food.

- [ ] **M1:** register page, profile page and password API
- [ ] **M2:** connect the donation form and donor dashboard
- [ ] **M3:** connect the food list, and build the food details API and page
- [ ] **M4:** connect the volunteers page
- [ ] **M5:** connect the admin users page

### Week 4: Claims and assignment

**Result:** an NGO claims food and assigns a volunteer.

- [ ] **M1:** navbar with role-based links, and the home page
- [ ] **M2:** donation details, edit and cancel
- [ ] **M3:** claim, release and my claims
- [ ] **M4:** assign API, OTP generation and `assign-dialog`
- [ ] **M5:** admin donations API and page

### Week 5: Pickup and delivery

**Result:** the whole journey works from posting to delivery. This is the minimum submission.

- [ ] **M1:** check login, role and ownership rules on all 31 endpoints
- [ ] **M2:** show the volunteer, OTP and progress to the donor
- [ ] **M3:** food type and servings filters, and claim status display
- [ ] **M4:** pickup list, details, OTP check and delivery
- [ ] **M5:** report APIs and `report-dialog`

### Week 6: Finish features

**Result:** all planned features work. Nothing new is added after this week.

- [ ] **M1:** clear error messages and expired-login handling
- [ ] **M2:** donor dashboard totals and status filter
- [ ] **M3:** phone layouts and consistent styling across pages
- [ ] **M4:** blocked volunteer, locked OTP and expired food cases
- [ ] **M5:** admin stats and reports pages

### Week 7: Testing and deployment

**Result:** the app is online and every test in this document passes.

- [ ] **M1:** test M2’s feature and fix own bugs
- [ ] **M2:** test M3’s feature and fix own bugs
- [ ] **M3:** test M4’s feature and fix own bugs
- [ ] **M4:** test M5’s feature and fix own bugs
- [ ] **M5:** test M1’s feature, then deploy the database, server and client

### Week 8: Report and demo

**Result:** the project is submitted and the demo is rehearsed.

- [ ] **M1:** report chapters on architecture and login
- [ ] **M2:** report chapters on database design and donations
- [ ] **M3:** report chapter on claims, plus all screenshots
- [ ] **M4:** report chapter on pickups, plus the final Postman collection
- [ ] **M5:** report chapters on admin and testing, `README.md`, demo data and backup video

### If work falls behind

Cut the reports feature first, then admin stats, then the servings filter. Never cut login, admin approval, claiming or OTP pickup.

## Supervision and Git workflow

Only the supervisor merges into `main`. Builders work on branches and open pull requests.

1. Create a branch such as `m3/claim-food`.
2. Commit small changes, such as `add claim food endpoint`.
3. Test the endpoint in Postman or the page in the browser.
4. Open a pull request with a screenshot or Postman result.
5. The supervisor reviews and merges it.

Each builder commits from their own GitHub account, so their contribution is visible.

### Weekly supervisor check

- [ ] Pull the latest `main` and run both apps
- [ ] Ask each builder to show this week’s work running
- [ ] Compare finished work with the weekly plan
- [ ] Check that URLs, field names and responses match this document
- [ ] Ask each builder to explain one piece of their own code
- [ ] Write down blockers and who will fix them

### A task is done when

- the endpoint checks login, role, ownership and input
- the page shows loading, empty and error messages
- the page works at phone width
- the request is saved in the Postman collection

### Tests to pass before submission

| Test | Expected | Owner |
| --- | --- | --- |
| Register with role `admin` | 400 | M1 |
| Blocked user logs in | 403 | M1 |
| Pending donor posts food | 403 | M2 |
| Donor edits claimed food | 409 | M2 |
| Second NGO claims the same food | 409 | M3 |
| NGO claims food past its safe-until time | 409 | M3 |
| NGO opens unclaimed food | Address and phone are hidden | M3 |
| Volunteer enters a wrong OTP | 400; locked with 429 after five | M4 |
| Volunteer opens another volunteer’s pickup | 403 | M4 |
| Donor opens `/api/admin/stats` | 403 | M5 |

## Demo and viva

The demo follows one donation from posting to delivery. Use a separate browser profile for each role.

1. **M5** approves a new NGO as admin.
2. **M2** posts 40 servings as a donor.
3. **M3** finds the food and claims it, then shows a second NGO being refused.
4. **M4** assigns a volunteer, enters the donor’s OTP and marks it delivered.
5. **M5** shows the updated totals.
6. **M1** explains login, roles and the architecture.

| Likely question | Short answer | Lead |
| --- | --- | --- |
| How is an API route protected? | Middleware checks the token, role and approval; the route handler checks ownership | M1 |
| Are Angular guards enough? | No, they only control navigation; the server makes the real check | M1 |
| Why is `expired` not saved? | It depends on the current time, so calculating it is always correct | M2 |
| How do you stop double claims? | One update succeeds only while the status is `available` | M3 |
| Why use an OTP? | It proves the volunteer met the donor | M4 |
| Why only three collections? | Each donation has one claim and one pickup, so one document is enough | M5 |
