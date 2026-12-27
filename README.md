# CookCraft API – A RESTful Recipe Management System

**CookCraft API** is a RESTful backend web service for managing recipes, built with **Node.js**, **Express**, **SQLite** (built-in `node:sqlite`), and **Swagger/OpenAPI 3.0.3**.

It provides full **CRUD** operations (`POST`, `GET`, `PUT`, `PATCH`, `DELETE`), category filtering, keyword search, sorting, recipe statistics (`/stats`), validation with detailed field-level errors, consistent JSON responses, an interactive Swagger UI page at `/api-docs`, a companion recipe website at `/`, a Postman collection, Docker support, and a GitHub Actions CI/CD pipeline.

---

## Technology Stack

- **Node.js** (v22.5+ / v24 / v26 — uses built-in `node:sqlite`)
- **Express 4** — REST API web framework
- **SQLite (`node:sqlite`)** — Built-in relational database stored in `cookcraft.db` (no C++ build tools needed)
- **Swagger UI (`swagger-ui-express`)** — Interactive OpenAPI 3.0.3 documentation at `/api-docs`
- **CORS & dotenv** — Cross-origin support and environment variable loading
- **Node Test Runner (`node --test`)** — Built-in automated unit & integration tests
- **Docker & GitHub Actions** — Containerized run option and automated CI/CD workflow

---

## Project Architecture

```text
cookcraft-api/
├── .github/
│   └── workflows/
│       └── ci-cd.yml           # GitHub Actions CI/CD pipeline (build, tests, artifact, GHCR, health check)
├── database/
│   ├── schema.sql              # Standalone SQLite table schema
│   └── seed.sql                # Sample Filipino recipes (idempotent SQL seed)
├── postman/
│   ├── cookcraft-api.postman_collection.json
│   └── cookcraft-api.postman_environment.json
├── public/
│   ├── index.html              # CookCraft Recipe Manager website (extra feature)
│   ├── styles.css              # Warm culinary styling
│   └── app.js                  # Connects website UI to /api/v1/recipes
├── scripts/
│   └── export-openapi.js       # Generates openapi.json from src/docs/swagger.js
├── src/
│   ├── server.js               # Entry point (loads .env, initializes DB, starts server on port 5000)
│   ├── app.js                  # Express app, middleware, Swagger UI (/api-docs), routes, error handlers
│   ├── db/
│   │   └── database.js         # SQLite setup and recipes table creation
│   ├── routes/
│   │   └── recipeRoutes.js     # /api/v1/recipes CRUD + /stats routes
│   ├── controllers/
│   │   └── recipeController.js # Business logic for each endpoint
│   ├── middleware/
│   │   ├── validateRecipe.js   # UUID, query param, and request body validation
│   │   └── errorHandler.js     # Invalid JSON (400), route not found (404), and global error handler (500)
│   └── docs/
│       └── swagger.js          # OpenAPI 3.0.3 specification
├── tests/
│   ├── unit.test.js            # Unit tests for validation & error-handling logic (8 tests)
│   └── recipes.test.js         # Integration tests for all HTTP endpoints (10 test groups)
├── .dockerignore
├── .env.example
├── .gitignore
├── DEMO.md                     # Step-by-step live demo guide
├── Dockerfile                  # Production container image (node:22-alpine)
├── PRESENTATION.md             # Presentation outline & defense Q&A
├── openapi.json
├── package-lock.json
├── package.json
└── README.md
```

---

## Installation & Setup (Windows PowerShell)

Open **PowerShell** inside the `cookcraft-api` folder:

```powershell
# 1. Install dependencies
npm install

# 2. Start in development mode (auto-reloads on file changes)
npm run dev
```

Or run without auto-reload:

```powershell
npm start
```

Open in your browser:

- **CookCraft Website:** http://localhost:5000
- **Swagger UI:** http://localhost:5000/api-docs
- **OpenAPI JSON:** http://localhost:5000/openapi.json
- **Recipes Endpoint:** http://localhost:5000/api/v1/recipes
- **Recipe Stats:** http://localhost:5000/api/v1/recipes/stats
- **API Welcome JSON:** http://localhost:5000/api
- **Health Check:** http://localhost:5000/health

### Run Automated Tests & Build Check

```powershell
# Run all unit + integration tests
npm test

# Run only unit tests (validation & error handlers)
npm run test:unit

# Run only integration tests (HTTP API endpoints)
npm run test:integration

# Syntax check + regenerate openapi.json
npm run build
```

### Re-export `openapi.json`

```powershell
npm run export:openapi
```

### Run with Docker (Optional)

```powershell
docker build -t cookcraft-api .
docker run --rm -p 5000:5000 cookcraft-api
```

---

## CI/CD Pipeline (Automating the API Lifecycle)

This repository includes a complete **CI/CD pipeline** defined in [`.github/workflows/ci-cd.yml`](.github/workflows/ci-cd.yml).

### Chosen Tools
- **CI/CD Platform:** **GitHub Actions** (selected because the source code is hosted on GitHub).
- **Container & Artifact:** **Docker** (`Dockerfile` using `node:22-alpine`) + zipped release artifact (`cookcraft-api-dist.zip`).
- **Deployment Targets:**
  - **Primary (automatic, zero extra secrets):** **GitHub Container Registry (GHCR)** (`ghcr.io/<owner>/cookcraft-api:latest` and `:<commit-sha>`), followed by a live container deployment & `/health` verification inside the CD job.
  - **Optional Cloud Host:** **Render** — if you add repository secrets `RENDER_DEPLOY_HOOK_URL` (and optionally `LIVE_APP_URL`), the CD job automatically triggers a Render redeploy and polls `${LIVE_APP_URL}/health`.

### How to Manually Trigger the Pipeline
The workflow includes `workflow_dispatch`, so you can run it anytime without pushing code:
1. Open your repository on **GitHub**.
2. Click the **Actions** tab.
3. In the left sidebar, click **CookCraft API CI/CD**.
4. Click **Run workflow** → choose branch **`main`** → click the green **Run workflow** button.

*(Note: Running on a `feature/*` branch runs **CI only**; the **CD** deployment job only runs from **`main`**.)*

### Step-by-Step Pipeline Walkthrough

```text
Push to main / feature/** (or PR / manual Run workflow)
  → CI: Checkout code & set up Node.js 22
  → CI: Install dependencies (npm ci)
  → CI: Build syntax check & verify openapi.json is up to date
  → CI: Run unit tests (tests/unit.test.js)
  → CI: Run integration tests (tests/recipes.test.js)  ← stops pipeline if any test fails
  → CI: Build Docker image & upload deployable artifact (cookcraft-api-dist.zip)
  → CD Gate: Only proceed on branch 'main' after CI succeeds
  → CD: Download verified CI artifact
  → CD: Log in to GHCR & push Docker image (:latest and :<sha>)
  → CD: Start deployed container & run /health, /api, /api/v1/recipes, /api-docs checks
  → CD: (Optional) Trigger Render deploy hook & verify live /health endpoint
```

---

## User Guide

See [DEMO.md](DEMO.md) for a step-by-step live demo script and [PRESENTATION.md](PRESENTATION.md) for defense talking points and Q&A.

### Endpoint Overview

| Method | Endpoint | Description | Success Status |
| --- | --- | --- | --- |
| `GET` | `/` | CookCraft Recipe Manager website | `200 OK` |
| `GET` | `/api` | API welcome message and links | `200 OK` |
| `GET` | `/health` | Check if the server is running | `200 OK` |
| `POST` | `/api/v1/recipes` | Add a new recipe | `201 Created` |
| `GET` | `/api/v1/recipes` | Get all recipes (`search`, `category`, `sort`, `order`) | `200 OK` |
| `GET` | `/api/v1/recipes/stats` | Get total count, average time, and counts by category | `200 OK` |
| `GET` | `/api/v1/recipes/:id` | Get one recipe by UUID | `200 OK` |
| `PUT` | `/api/v1/recipes/:id` | Replace all fields of a recipe | `200 OK` |
| `PATCH` | `/api/v1/recipes/:id` | Partially update specific fields | `200 OK` |
| `DELETE` | `/api/v1/recipes/:id` | Delete a recipe permanently | `200 OK` |

### Sample Request (`POST /api/v1/recipes`)

```json
{
  "name": "Chicken Adobo",
  "description": "A classic Filipino savory dish braised in soy sauce, vinegar, and garlic.",
  "category": "Dinner",
  "ingredients": [
    "1 kg chicken thighs",
    "1/2 cup soy sauce",
    "1/3 cup cane vinegar",
    "6 cloves garlic, crushed",
    "2 bay leaves"
  ],
  "instructions": "1. Marinate chicken in soy sauce and garlic for 30 minutes.\n2. Simmer with bay leaves for 25 minutes.\n3. Add vinegar and simmer uncovered for 10 more minutes.",
  "prep_time": 15,
  "cook_time": 35,
  "servings": 4
}
```

### API Design Choices

#### 1. Plural Resource Names (`/api/v1/recipes`)
- REST treats URLs as **resources (nouns)** rather than actions (verbs). Using `/recipes` instead of `/getRecipes` or `/createRecipe` keeps endpoints consistent for both collections (`/api/v1/recipes`) and single items (`/api/v1/recipes/:id`).

#### 2. Proper HTTP Methods
- **`POST`** creates a new recipe.
- **`GET`** retrieves recipes (safe and read-only).
- **`PUT`** replaces all editable fields of a recipe (idempotent).
- **`PATCH`** updates only the fields sent in the request body.
- **`DELETE`** permanently removes a recipe.

#### 3. Meaningful HTTP Status Codes
- **`200 OK`** — Successful read, update, stats, or delete response.
- **`201 Created`** — Recipe created successfully (with a `Location` header).
- **`400 Bad Request`** — Invalid recipe fields, invalid UUID, invalid query parameter, empty `PATCH` body, or malformed JSON.
- **`404 Not Found`** — Recipe ID does not exist or URL route is unknown.
- **`500 Internal Server Error`** — Unexpected server or database error (internal details hidden from clients).

#### 4. API Versioning (`/api/v1/recipes`)
- Prefixing routes with `/api/v1` protects existing clients from future breaking changes. If a v2 changes response shapes or field rules, it can be served at `/api/v2/recipes` while `/api/v1/recipes` continues working.