# CookCraft API — Live Demo Guide

This guide walks through a clean 5-minute demonstration of **CookCraft API** from start to finish, including the website, Swagger UI, Postman, automated tests, Docker, and GitHub Actions CI/CD.

---

## 1. Before You Start

Open **PowerShell** (or VS Code Terminal) inside the `cookcraft-api` folder and make sure dependencies are installed:

```powershell
npm install
```

Confirm nothing else is already running on port `5000`. If it is, stop it first:

```powershell
Stop-Process -Id (Get-NetTCPConnection -LocalPort 5000 -State Listen).OwningProcess -Force
```

---

## 2. Run the Automated Test Suite

Show that all **10 automated API tests** pass against an isolated temporary SQLite database:

```powershell
npm test
```

Highlight what is tested:
- Website (`/`), API info (`/api`), health check (`/health`), `/openapi.json`, and Swagger UI (`/api-docs`)
- Full CRUD: `POST` (`201` + `Location` header), `GET`, `PUT`, `PATCH`, `DELETE`
- Filtering (`category`), search (`search`), sorting (`sort`/`order`), and `/stats`
- Validation and error handling (`400` bad UUID, empty `PATCH`, invalid JSON, bad query params, and `404` missing recipe/route)

---

## 3. Start the Server

```powershell
npm run dev
```

You should see:

```text
CookCraft website running at http://localhost:5000
Recipes API available at http://localhost:5000/api/v1/recipes
Swagger UI available at http://localhost:5000/api-docs
```

*(Optional)* Load sample recipes into `cookcraft.db` using the SQL scripts in `database/`:
- Schema reference: `database/schema.sql`
- Sample data (6 Filipino recipes): `database/seed.sql`

---

## 4. Demo the Website & Swagger UI

### A. CookCraft Recipe Manager Website
1. Open **http://localhost:5000**.
2. Point out the live stats cards (loaded from `GET /api/v1/recipes/stats`).
3. Click **Add Recipe**, create **Chicken Adobo**, and show it immediately appears in the list.
4. Use the **Search**, **Category filter**, and **Sort** dropdowns.
5. Click a recipe to **View**, **Edit**, and **Delete** it.

### B. Interactive Swagger UI (`/api-docs`)
1. Open **http://localhost:5000/api-docs** (or click **API Docs** on the website).
2. Expand **`POST /api/v1/recipes`** → **Try it out** → **Execute** → show `201 Created` and copy the returned UUID `id`.
3. Expand **`GET /api/v1/recipes`** → show the saved recipe in the JSON response (`200 OK`).
4. Expand **`GET /api/v1/recipes/stats`** → show `total`, `average_total_time_minutes`, and `by_category`.
5. Expand **`PATCH /api/v1/recipes/{id}`** → paste the UUID, send `{"servings": 6}` → show `200 OK` with updated `servings` and `updated_at`.
6. Expand **`DELETE /api/v1/recipes/{id}`** → paste the UUID → show `200 OK`, then call `GET /api/v1/recipes/{id}` again to prove it now returns `404 Not Found`.

---

## 5. Demo the Postman Collection (Optional)

1. Open **Postman**.
2. Import `postman/cookcraft-api.postman_collection.json` and `postman/cookcraft-api.postman_environment.json`.
3. Select the **CookCraft Local** environment.
4. Run requests in order: **Create Recipe (POST)** automatically saves the new recipe's UUID into `{{recipeId}}`, so **Get by ID**, **PUT**, **PATCH**, and **DELETE** work without copy-pasting.

---

## 6. Demo Docker (Optional)

If Docker Desktop is installed:

```powershell
docker build -t cookcraft-api .
docker run --rm -p 5000:5000 --name cookcraft-demo cookcraft-api
```

Then open **http://localhost:5000/health** or **http://localhost:5000/api-docs**. Press `Ctrl + C` to stop the container.

---

## 7. Demo the GitHub Actions CI/CD Pipeline

1. Open your GitHub repository in the browser.
2. Click the **Actions** tab (or click the green checkmark next to your latest commit).
3. Show the **CookCraft API CI** workflow steps:
   - Checkout code & set up Node.js 22
   - `npm ci` (clean dependency install)
   - `npm test` (all 10 automated tests)
   - `npm run export:openapi` check (`openapi.json` stays in sync with `src/docs/swagger.js`)
   - Live server smoke test on `/health`, `/api`, `/api/v1/recipes`, and `/api-docs`
   - Docker image build verification (`docker build -t cookcraft-api:ci .`)
