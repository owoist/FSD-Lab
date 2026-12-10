# Sample data

The public **Statistics** page (`/stats`) only shows community figures once at least 5 people have saved a month. On a fresh database it shows "Not enough data yet". To fill it with realistic figures, load the sample data that ships with the repo.

## What's included

`backend/sample-data/footprints.json` holds **418 saved months from 48 fictional users**, December 2025 to November 2026:

- **Mix of lifestyles:** students, city commuters, suburban families, two-wheeler riders and a few frequent flyers.
- **Indian diet mix:** mostly mixed and vegetarian, with some vegan, pescatarian and meat-heavy.
- **Seasons:** electricity rises in April–June for air conditioning.
- **A gradual improvement trend,** because most users act on their reduction plan over the year.

Each row stores only `userId`, `month` and the calculator `inputs`. The seed script recalculates `result` with the current emission factors in `backend/src/calc.js`, so the data stays consistent if you change those factors. Re-run the seed after changing them.

Every sample user's id starts with `sample-user-`. The seed script only ever deletes ids with that prefix, so **footprints saved by real accounts are never touched**.

## Fresh clone: full setup with sample data

```bash
git clone <repo-url> && cd FSD-Lab
npm run install:all
```

### 1. Environment files

```bash
cp backend/.env.example backend/.env       # defaults work for a local MongoDB
cp frontend/.env.example frontend/.env
```

Then edit `frontend/.env`:

```env
BETTER_AUTH_SECRET=<output of: openssl rand -base64 32>
BETTER_AUTH_URL=http://localhost:3000
```

### 2. Start MongoDB

If you don't have MongoDB installed, run it in a container. The named volume keeps your data between restarts:

```bash
docker run -d --name ecometrics-mongo -p 27017:27017 -v ecometrics-mongo:/data/db mongo:7
# Podman works the same: replace "docker" with "podman"
```

Later, restart it with `docker start ecometrics-mongo`.

Using MongoDB Atlas instead? Put your connection string in `MONGODB_URI` in `backend/.env`.

### 3. Create the login tables (first time only)

```bash
cd frontend && npx @better-auth/cli migrate && cd ..
```

### 4. Load the sample data

```bash
npm run seed
```

Expected output:

```
Removed 0 existing sample footprints.
Inserted 418 footprints for 48 sample users.
```

### 5. Run the app

```bash
npm run dev
```

Open http://localhost:3000/stats. The API equivalent is http://localhost:4000/api/stats.

## Commands

Run from the repo root (or from `backend/` without the `--prefix`):

| Command | What it does |
| - | - |
| `npm run seed` | Removes existing sample footprints, then inserts the ones in `footprints.json`. Safe to run any number of times |
| `npm run seed:clear` | Removes sample footprints only, leaving real users' data |

## Notes

- **Stats not updating after seeding?** The backend caches `/api/stats` for 5 minutes. Restart the backend (or wait) to see the change.
- **"Could not connect to MongoDB":** check that the container or service is running and that `MONGODB_URI` in `backend/.env` points to it.
- **Adding your own sample rows:** add objects to `footprints.json` in the same shape, using a `userId` that starts with `sample-user-`:

  ```json
  {
    "userId": "sample-user-49",
    "month": "2026-11",
    "inputs": {
      "kwh": 180,
      "diet": "vegetarian",
      "km": { "car": 200, "bike": 0, "bus": 60, "rail": 100, "flight": 0 },
      "lpgKg": 4,
      "wasteKg": 15
    }
  }
  ```

  The seed script refuses to run if any row's `userId` lacks the prefix.
- Sample data is fictional and for demonstrations only. Clear it with `npm run seed:clear` before using the app with real people, or the community statistics will include it.
