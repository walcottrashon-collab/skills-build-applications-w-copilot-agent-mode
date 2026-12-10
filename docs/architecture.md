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

## Implementation Decisions

### Backend

- Express will provide REST API endpoints for users, teams, activities, and workouts.
- MongoDB will be the system of record for application data.
- Mongoose models will define schema validation and relationships between entities.
- Route handlers will contain business logic and return JSON responses.
- Seed data must be idempotent so it can run multiple times without creating duplicates.

### Frontend

- React will provide the user interface.
- Components will communicate with the backend through HTTP requests.
- State will be managed within React components using hooks.
- UI components should be reusable and focused on a single responsibility.
- Frontend behavior must match the API contracts defined by the backend.

### Data Relationships

- A Team contains many Users.
- A User may belong to a Team.
- A User can have many Activities.
- Activities may be associated with Workouts.
- References between collections will use MongoDB ObjectIds.

### Development Approach

- Implement the smallest failing behavior first.
- Keep frontend and backend concerns separated.
- Use tests to confirm behavior before moving to the next feature.
- Preserve existing API contracts and data model boundaries.

## Test Plan

### Backend Tests

1. Verify Mongoose models create valid documents.
2. Verify schema validation rejects invalid data.
3. Verify entity relationships are stored correctly.
4. Verify API routes return expected status codes.
5. Verify API responses match documented contracts.
6. Verify seed scripts can run multiple times safely.

### Frontend Tests

1. Verify components render without errors.
2. Verify user interactions update component state correctly.
3. Verify API calls are handled successfully.
4. Verify loading and error states are displayed correctly.
5. Verify data received from the backend is rendered accurately.

### Integration Tests

1. Verify frontend can retrieve data from backend endpoints.
2. Verify new records are persisted in MongoDB.
3. Verify related entities remain connected correctly.
4. Verify end-to-end workflows complete successfully.

### Regression Tests

1. Run all backend test suites.
2. Run all frontend test suites.
3. Confirm previously passing tests remain green after changes.
4. Fix failing tests one feature at a time until the entire suite passes.