# OctoFit Tracker architecture

OctoFit Tracker is a three-tier application for a school fitness program. The starter code includes API contracts and intentionally incomplete implementation points so you can use GitHub Copilot agent mode in a test-driven loop.

![Three-tier OctoFit architecture](../.github/images/octofit-architecture.svg)

## Tier boundaries

- **Presentation tier**: React 19, Vite, React Router, Bootstrap, and a shared API client in `octofit-tracker/frontend/src`.
- **Logic tier**: Express and TypeScript routes/services in `octofit-tracker/backend/src` expose `/api/*` behavior on port `8000`.
- **Data tier**: Mongoose models and seed data in `octofit-tracker/backend/src/models` and `src/scripts/seed.ts` persist to MongoDB on port `27017`.

## Ports and environment rules

- MongoDB: `27017`
- Express API: `8000`
- Vite frontend: `5173`
- The browser calls relative `/api` paths. Vite proxies them to `http://localhost:8000`, so the unauthenticated API port stays private in Codespaces. `VITE_API_BASE_URL` can override the base URL.

## API contract

| Capability | Method and path | Expected behavior |
| --- | --- | --- |
| Activity tracking | `GET /api/activities`, `POST /api/activities` | List and create valid activity records. POST accepts `userId`, `teamId`, `type`, and `minutes`; `userId` and `teamId` must be well-formed IDs for an existing user and team; otherwise respond with a deliberate 4xx (never a 500 from a cast error). A created activity stores the submitted `user`, `team`, `type`, and `minutes` plus computed `points` and `occurredAt`. |
| Teams | `GET /api/teams`, `POST /api/teams` | List and create teams with members. Created and listed teams keep the submitted `name` and `mascot`. Reject a team without a name with `400`. |
| Leaderboard | `GET /api/leaderboard` | Return teams ordered by the sum of their activity points, highest first. Each entry has `teamName`, `totalPoints`, and a 1-based `rank`. |
| Workout suggestions | `GET /api/workouts/suggestions/:userEmail` | Recommend workouts from recent activity patterns for the matching seeded user's email address. The first suggestion's `focus` matches that user's goal or recent activity, with a `reason` explaining why. An email with no matching user returns a deliberate 4xx (for example, `404`). |

## Implementation decisions

- Presentation tier decision: Build navigable React views for activities, teams, leaderboard, and workouts; use the shared API client and expose loading, empty, success, and accessible error states.
- Logic tier decision: Keep Express routes thin and put validation, data access, and response shaping in the service layer; return deliberate `4xx` responses for bad requests and unknown users or references.
- Data tier decision: Define required Mongoose fields and ObjectId references in MongoDB, preserve representative seed records, and keep seed operations idempotent.
- Activity tracking approach: Validate `userId` and `teamId` plus required fields, verify the referenced records exist, compute positive `points`, and set `occurredAt`.
- Team management approach: Require `name` and `mascot`, default `members` to an empty array, and return submitted team and member data consistently.
- Leaderboard approach: Sum activity `points` by team, sort totals descending, and add a 1-based `rank` to each `{ teamName, totalPoints, rank }` entry.
- Workout suggestions approach: Find the user by email, match seeded workouts to the user's goal or recent activity pattern, and include a reason for the first suggestion.

## Test plan

- Data-tier command: `npm run test:data --prefix octofit-tracker/backend`
  - Data failures indicate missing schema fields, required validation, references, or non-idempotent seed behavior.

- API command: `npm run test:api --prefix octofit-tracker/backend`
  - API failures indicate incorrect route/service behavior, status codes, validation, aggregation, or response shapes.

- Frontend command: `npm test --prefix octofit-tracker/frontend`
  - Frontend failures indicate missing API rendering or loading, empty, and error-state behavior.

- Backend build command: `npm run build --prefix octofit-tracker/backend`
  - Build failures indicate TypeScript, import, or syntax issues in the backend.

- Frontend build command: `npm run build --prefix octofit-tracker/frontend`
  - Build failures indicate TypeScript, React, dependency, or Vite configuration issues.
