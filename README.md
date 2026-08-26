# 🩸 TRUE DROP — Online Blood Donation Web Application

TRUE DROP connects blood donors with recipients in real time using an
AI-powered donor-recipient matching engine, live notifications, a secure
JWT-based donor portal, and predictive analytics with chatbot support.

**Stack:** React.js (Vite + Tailwind) · Node.js/Express · MongoDB (Mongoose) · JWT · Socket.IO
(AWS S3 env vars are scaffolded for future profile-photo/document uploads.)

```
true-drop/
├── backend/     Node/Express API, MongoDB models, matching + analytics engine, Socket.IO
└── frontend/    React SPA (Vite + Tailwind)
```

## Features → where they live

| Resume bullet | Implementation |
|---|---|
| AI-powered donor-recipient matching | `backend/utils/matching.js` — multi-factor scoring (blood compatibility, Haversine distance, eligibility, urgency, donor rating) |
| Real-time request tracking & notifications | `backend/socket.js`, `Notification` model, Socket.IO events (`notification`, `request:new`, `request:updated`), `NotificationBell.jsx` |
| Secure user portal (registration, eligibility, booking) | JWT auth (`authController.js`, `middleware/auth.js`), `utils/eligibility.js`, `Booking` model + routes |
| Predictive analytics & chatbot | `backend/utils/analytics.js` (linear-regression demand forecast), `backend/utils/chatbot.js` (rule-based assistant), `Analytics.jsx`, `ChatWidget.jsx` |

## 1. Prerequisites

- Node.js 18+
- A MongoDB instance — either:
  - local: `mongodb://127.0.0.1:27017/truedrop` (install MongoDB Community Server), or
  - free cloud: a [MongoDB Atlas](https://www.mongodb.com/atlas) cluster (get its connection string)

## 2. Backend setup

```bash
cd backend
cp .env.example .env
# edit .env: set MONGO_URI and a strong JWT_SECRET
npm install
npm run seed     # optional: creates 5 demo donors + 1 recipient + 1 demo request
npm run dev       # starts API on http://localhost:5000
```

Demo accounts created by `npm run seed` (password for all: `password123`):
- `aarav@example.com` — donor, O- (universal donor)
- `isha@example.com` — donor, A+
- `rohan@example.com` — donor, B+
- `meera@example.com` — donor, AB+
- `kabir@example.com` — donor, O+
- `recipient@example.com` — recipient/requester account, already has 1 open critical O+ request

## 3. Frontend setup

```bash
cd frontend
cp .env.example .env    # defaults already point at localhost:5000
npm install
npm run dev              # starts the app on http://localhost:5173
```

Open http://localhost:5173, register or log in with a seeded account.

## 4. Try the core flow

1. Log in as `recipient@example.com` → **Request Blood** → submit a request.
   This immediately runs the matching engine and pushes real-time
   notifications to compatible, eligible, nearby donors.
2. Log in (a different browser/incognito window) as a matching donor, e.g.
   `aarav@example.com` (O-, matches everything) → you'll see the
   notification bell light up live, and the request under **Dashboard → Your matches**.
3. From **Requests**, click **Book a donation** to schedule a slot — the
   requester gets a real-time notification.
4. Visit **Analytics** for demand/supply breakdowns and a 7-day forecast.
5. Click the 💬 chat bubble (bottom-right) to ask the assistant about
   eligibility, blood types, or how to donate.

## 5. API overview

All routes are prefixed with `/api`. JWT-protected routes require
`Authorization: Bearer <token>`.

```
POST   /auth/register            Create account (donor/recipient)
POST   /auth/login               Log in
GET    /auth/me                  Current user

GET    /users/me                 Profile
PUT    /users/me                 Update profile
POST   /users/eligibility-check  Run eligibility rules against a profile
GET    /users/donors             List/filter donors

POST   /requests                 Create a blood request (triggers AI matching + notifications)
GET    /requests                 List requests (filter by status/bloodGroup/mine)
GET    /requests/matches/mine    Requests this donor was matched to
GET    /requests/:id             Request detail
PATCH  /requests/:id/status      Update status (owner/admin only)

POST   /bookings                 Book a donation slot
GET    /bookings/mine            My bookings
PATCH  /bookings/:id/status      Update booking status

GET    /notifications            List notifications
PATCH  /notifications/:id/read   Mark one read
PATCH  /notifications/read-all   Mark all read

GET    /analytics/dashboard      Totals, demand/supply by blood group, 7-day forecast

POST   /chatbot                  { message } -> { intent, reply }
```

## 6. Notes on the "AI-powered" matching engine

Rather than a black-box ML classifier (which would need a labelled training
set that doesn't exist for a fresh donation platform), `matching.js`
implements an explainable, tunable **scoring model**:

- Hard filter: blood-type compatibility (donor → recipient compatibility chart) and donor eligibility (availability, 90-day donation gap, medical deferral flags).
- Weighted score: exact blood-type match bonus, O- universal-donor bonus, proximity (Haversine distance, weighted more heavily for critical urgency), donor recency/rest bonus, and donor reliability rating.
- Output is sorted, capped, and persisted on the request (`matchedDonors`) with a full score/distance so results are auditable — every match can be explained by pointing at the score breakdown.

This pattern (transparent heuristic model v1 → collect real outcome data →
train a learned ranker v2) is how many production "AI matching" systems are
actually bootstrapped before enough labelled data exists.

## 7. Predictive analytics

`utils/analytics.js` buckets historical blood requests by day and fits an
ordinary-least-squares linear regression to forecast unit demand for the
next 7 days, plus a demand-vs-supply breakdown by blood group — all
computed on read, no separate ML pipeline required.

## 8. Deployment (AWS)

This project is structured for a typical AWS deployment:
- **Backend**: EC2 / Elastic Beanstalk / ECS running the Express app, or
  containerize with a `Dockerfile` (not included — add one for your target).
- **Database**: MongoDB Atlas (works from anywhere) or self-hosted on EC2.
- **Frontend**: `npm run build` in `frontend/` produces a static `dist/`
  folder — deploy to S3 + CloudFront.
- **Secrets**: store `JWT_SECRET`, `MONGO_URI`, AWS keys in AWS Secrets
  Manager / SSM Parameter Store rather than committing `.env`.

## 9. Security notes

- Passwords hashed with bcrypt, never returned in API responses.
- JWT auth on all mutating/read-sensitive routes.
- Rate limiting on `/api/*` (`express-rate-limit`).
- Role-based checks (`requester`/`admin` only can update a request's status; donor/requester/admin only can update a booking).
- Eligibility and medical-deferral flags are enforced server-side in the matching engine, not just client-side.

---

Built as a portfolio/demo project. The medical eligibility rules are
simplified for demonstration and are **not** a substitute for real donor
health screening.
