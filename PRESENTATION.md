# CookCraft API — Presentation & Defense Guide

A concise outline and Q&A sheet to help you present and defend **CookCraft API – A RESTful Recipe Management System**.

---

## 1. Slide / Talking Point Outline

### Slide 1 — Problem & Solution
- **Problem:** Recipes scattered across notes, chats, and bookmarks are hard to search, filter, update, and share consistently.
- **Solution:** **CookCraft API** is a RESTful backend service backed by SQLite that stores, validates, searches, updates, and summarizes recipes over standard HTTP/JSON — with an interactive Swagger UI and a lightweight web interface.

### Slide 2 — Technology Stack
- **Runtime:** Node.js (v22+ / v24 / v26)
- **Framework:** Express 4
- **Database:** SQLite via built-in `node:sqlite` (zero native C++ build tools required)
- **Documentation:** OpenAPI 3.0.3 + Swagger UI (`swagger-ui-express`)
- **Testing:** Built-in Node.js test runner (`node --test`) + `fetch`
- **DevOps:** Docker (`Dockerfile`, `.dockerignore`) & GitHub Actions CI/CD (`.github/workflows/ci-cd.yml`)

### Slide 3 — Architecture
```text
Client (Website / Swagger UI / Postman)
        │  HTTP + JSON
        ▼
Express App (src/app.js)
  ├── Middleware (CORS, JSON parsing, validation, error handler)
  ├── Routes (src/routes/recipeRoutes.js)
  └── Controllers (src/controllers/recipeController.js)
        │  Parameterized SQL
        ▼
SQLite Database (src/db/database.js → cookcraft.db)
```
- Separating **`src/app.js`** (Express app config) from **`src/server.js`** (listening on port `5000`) lets automated tests start the app on a random port with an isolated temporary SQLite database.

### Slide 4 — API Design Choices (Key Instructor Requirement)
| Design Choice | What CookCraft Does | Why It Matters |
| --- | --- | --- |
| **API Versioning** | `/api/v1/recipes` | Protects existing clients if future breaking changes move to `/api/v2`. |
| **Plural Resource Nouns** | `/recipes`, `/recipes/:id` | REST models URLs as resources (nouns), not verbs like `/getRecipes`. |
| **Proper HTTP Methods** | `POST`, `GET`, `PUT`, `PATCH`, `DELETE` | Each verb clearly communicates intent (create, read, replace, partial update, delete). |
| **Meaningful Status Codes** | `200`, `201`, `400`, `404`, `500` | Clients know immediately whether a request succeeded or what failed. |
| **Consistent JSON Envelope** | `{ success, message, data }` (+ `count`, `errors`) | Predictable response format for websites and other API consumers. |
| **UUID Primary Keys** | `crypto.randomUUID()` | Non-guessable, globally unique IDs; invalid UUIDs fail fast with `400`. |
| **Two-Layer Validation** | Middleware + SQLite `CHECK` constraints | Prevents blank text, empty ingredients, negative times, and `servings < 1`. |
| **Route Ordering** | `GET /stats` declared before `GET /:id` | Prevents Express from treating `"stats"` as a recipe UUID. |

### Slide 5 — Testing, Documentation & CI/CD
- **Automated Tests:** 8 unit tests (`tests/unit.test.js`) + 10 integration test groups (`tests/recipes.test.js`) covering validation logic, CRUD, filtering, sorting, stats, invalid JSON, invalid UUIDs, empty `PATCH`, and unknown routes.
- **API Docs:** Live interactive Swagger UI at `/api-docs` plus exported `openapi.json` and a ready-to-import Postman collection in `postman/`.
- **CI/CD Pipeline:** On push to `main` / `feature/**` (or manual `workflow_dispatch`), GitHub Actions runs `npm ci`, `npm run build` + `openapi.json` check, unit & integration tests, Docker build, and uploads `cookcraft-api-dist.zip`. Only on `main` after CI passes, CD publishes to GHCR, verifies the container `/health` endpoint, and optionally triggers Render deployment.

---

## 2. Common Instructor Questions & Answers

**Q: Why use `PUT` vs. `PATCH`?**
> `PUT` replaces the entire recipe (all required fields must be sent). `PATCH` updates only the fields you provide — for example, sending just `{"servings": 6}` leaves the name, ingredients, and instructions untouched.

**Q: Why does `POST /api/v1/recipes` return `201 Created` instead of `200 OK`?**
> `201` specifically tells the client a new resource was created and includes a `Location` header pointing to `/api/v1/recipes/<new-id>`.

**Q: How do you prevent SQL injection?**
> Every query in `src/controllers/recipeController.js` uses parameterized placeholders (`?`) with `.prepare(...).run(...)` / `.all(...)` / `.get(...)`, and `sort` / `order` are strictly whitelisted before being inserted into `ORDER BY`.

**Q: How are ingredients stored in SQLite?**
> As a JSON array string in the `ingredients` column (for example, `["1 kg chicken thighs","1/2 cup soy sauce"]`), serialized with `JSON.stringify()` on write and parsed back to a JavaScript array with `JSON.parse()` on read.

**Q: Why did you use Node's built-in `node:sqlite` instead of `better-sqlite3`?**
> `node:sqlite` requires zero C++ compilation tools (making `npm install` work smoothly across Windows, Linux, and Node 22/24/26 without Visual Studio Build Tools), while still providing fast synchronous SQLite queries with WAL mode.

**Q: What happens when a client sends bad data or a nonexistent ID?**
> Invalid JSON, invalid UUID format, invalid query parameters, empty `PATCH`, or failing field rules return `400 Bad Request` with clear error details. A valid UUID that does not exist returns `404 Not Found`. Unexpected server errors return `500` without leaking internal stack traces.

**Q: Why is there a `database/` folder if `src/db/database.js` creates the table automatically?**
> `src/db/database.js` ensures the app works out-of-the-box on first run, while `database/schema.sql` documents the table structure in standard SQL and `database/seed.sql` provides repeatable sample Filipino recipes for demos.