# Restaurant Daily Menu Management

A simple internal web application for a restaurant to maintain a library of
dishes, build a daily menu from that library, reuse/copy previous menus, and
print a clean A4 menu for the day.

This is intentionally a small, internal tool — not a production-grade,
multi-tenant system.

## What it does

- Maintains a reusable database of **dishes** (name, description, category,
  price, cost, allergens, active flag).
- Lets staff build a **daily menu** for any date by selecting dishes from the
  library, grouped by category (Appetizer, Main Course, Side, Dessert), with
  drag-free up/down reordering within each category.
- Stores every menu that's ever been created so it can be **reopened, edited,
  or copied** to a new date ("Copy from previous menu" / "Duplicate to
  another date").
- Produces a **print-ready A4 menu** (browser print dialog, `@media print`
  CSS) showing the restaurant's branding, the selected dishes, prices, and
  allergens. Cost/margin information never appears on the printed menu.
- Has a **Restaurant Settings** page (name, address, phone, email, website,
  description, logo/image) used in the printed header.
- Is protected by a single **username/password login** (credentials come
  from environment variables — there is no user/role system).

## Tech stack

- **Backend:** Python, FastAPI, SQLAlchemy, Pydantic, PostgreSQL
- **Frontend:** React, Vite, TypeScript, React Router, plain CSS
- **Infrastructure:** Docker, Docker Compose

## Requirements

- Docker and Docker Compose (Docker Desktop on Windows/Mac, or Docker Engine
  + Compose plugin on Linux)

Nothing else needs to be installed on your machine — the frontend and
backend are built and run entirely inside containers.

## How to start it

From the project root:

```bash
docker compose up --build
```

This will:

1. Start a PostgreSQL container with a persistent volume.
2. Build and start the FastAPI backend, which waits for PostgreSQL to be
   ready, creates all tables, and seeds sample data (see below).
3. Build the React frontend into static files and serve them via nginx,
   which also proxies `/api/*` and `/uploads/*` to the backend.

### URLs

- **Frontend (the app):** http://localhost:5173
- **Backend API:** http://localhost:8000 (also reachable via
  http://localhost:5173/api through the frontend's nginx proxy)
- **API docs (Swagger UI):** http://localhost:8000/docs

### Default login credentials

```
Username: admin
Password: admin
```

These come from the `ADMIN_USERNAME` / `ADMIN_PASSWORD` environment
variables in `docker-compose.yml`. Change them (or override via a `.env`
file at the project root, since Compose reads one automatically) before
exposing the app beyond your local machine.

## How the database is initialized

On startup the backend:

1. Waits for PostgreSQL to accept connections (with retries, so a slow
   Postgres start doesn't crash the backend).
2. Runs `Base.metadata.create_all()` to create all tables if they don't
   exist yet — there is no separate migration tool, in keeping with the
   "keep it simple" brief.
3. Seeds the database **only if it's empty**, inserting:
   - The 14 standard EU allergens.
   - A sample restaurant ("La Trattoria").
   - 10 sample dishes across all four categories (Bruschetta, Caprese
     Salad, Minestrone, Beef Tagliata, Grilled Sea Bass, Pasta Carbonara,
     Roasted Potatoes, Seasonal Vegetables, Tiramisu, Panna Cotta).
   - Two sample menus: one dated today, one dated yesterday, so the
     dashboard and the "copy from previous menu" flow have real data to
     show immediately.

This means the app is usable right after `docker compose up --build`
finishes, with no manual setup step.

## How to stop / reset the application

Stop the containers (data is preserved in Docker volumes):

```bash
docker compose down
```

Stop the containers **and delete all data** (database + uploaded images) to
start completely fresh:

```bash
docker compose down -v
```

## Project structure

```
restaurant-menu/
├── docker-compose.yml
├── README.md
├── backend/
│   ├── Dockerfile
│   ├── requirements.txt
│   └── app/
│       ├── main.py            # app setup, startup/seed, error handlers
│       ├── config.py          # environment-driven settings
│       ├── database.py        # SQLAlchemy engine/session
│       ├── auth.py            # JWT issuing/verification
│       ├── models/            # SQLAlchemy models (restaurant, dish, allergen, menu)
│       ├── schemas/           # Pydantic request/response schemas
│       ├── routers/           # auth, dishes, allergens, menus, restaurant, uploads
│       └── services/seed.py   # seed data
└── frontend/
    ├── Dockerfile
    ├── nginx.conf             # serves the built app, proxies /api and /uploads
    ├── package.json
    ├── vite.config.ts
    └── src/
        ├── main.tsx / App.tsx
        ├── context/AuthContext.tsx
        ├── services/          # fetch-based API client
        ├── types/             # shared TypeScript types
        ├── components/        # Navbar, DishForm, MenuDishSelector, etc.
        ├── pages/              # Dashboard, Dishes, Menus, PrintMenu, Settings, ...
        └── styles/print.css   # A4 print stylesheet
```

## API overview

All endpoints except `/api/auth/login` and `/api/health` require an
`Authorization: Bearer <token>` header, obtained by logging in.

| Method | Path                          | Description                          |
|--------|-------------------------------|---------------------------------------|
| POST   | `/api/auth/login`             | Log in, returns a JWT                |
| GET    | `/api/auth/me`                | Current user                         |
| GET    | `/api/dishes`                 | List dishes (filter by category/active/search) |
| POST   | `/api/dishes`                 | Create a dish                        |
| PUT    | `/api/dishes/{id}`            | Update a dish                        |
| DELETE | `/api/dishes/{id}`            | Delete a dish                        |
| GET    | `/api/allergens`              | List the fixed EU allergen list      |
| GET    | `/api/menus`                  | List menus (summary, most recent first) |
| GET    | `/api/menus/{id}`             | Get a full menu with its dishes      |
| GET    | `/api/menus/date/{date}`      | Get the menu for a specific date     |
| POST   | `/api/menus`                  | Create a menu                        |
| PUT    | `/api/menus/{id}`             | Update a menu (date, title, dishes)  |
| DELETE | `/api/menus/{id}`             | Delete a menu                        |
| POST   | `/api/menus/{id}/copy`        | Copy a menu to another date          |
| GET    | `/api/restaurant`              | Get restaurant info                  |
| PUT    | `/api/restaurant`              | Update restaurant info               |
| POST   | `/api/uploads/image`           | Upload a logo/image, returns its URL |

## Assumptions made

- Authentication is a single shared admin account (env-var credentials) with
  a stateless JWT session — there's no per-user account system, matching the
  "don't over-engineer" instruction.
- The restaurant image can be uploaded as a file (stored on a Docker volume
  and served at `/uploads/...`) **or** set via a plain URL — both are
  supported on the Settings page.
- Money is stored as `NUMERIC(10,2)` in PostgreSQL (exact decimal storage)
  rather than floating point, matching the "avoid floating point for money"
  requirement.
- A menu is uniquely identified by its date (one menu per day); creating a
  second menu for the same date is rejected, and copying onto an existing
  date requires explicit overwrite confirmation.
- Dish cost/margin is shown in the Dishes list for internal use only and is
  never sent to or rendered on the print page.
