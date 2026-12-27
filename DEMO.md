# CookCraft API — CI/CD Live Demo Guide

This guide walks through the live demonstration required by **Automating the API Lifecycle: Implementing CI/CD** — showing the pipeline run automatically, verify tests, publish the deployable artifact/image, and deploy a small change.

---

## 1. Show the Local Tests First (Unit + Integration)

In **PowerShell** inside `cookcraft-api`:

```powershell
npm run build
npm run test:unit
npm run test:integration
```

Or run everything together:

```powershell
npm test
```

Point out:
- **Unit tests (`tests/unit.test.js`)** test validation & error-handling logic directly (8 tests).
- **Integration tests (`tests/recipes.test.js`)** test real HTTP requests against a temporary SQLite database (10 test groups).

---

## 2. Walk Through the CI/CD Configuration File

Open `.github/workflows/ci-cd.yml` and explain the 3 phases:
1. **Triggers:** Runs automatically on pushes to `main` and `feature/**`, pull requests to `main`, and manually via `workflow_dispatch`.
2. **CI Job (`ci`):** Installs dependencies (`npm ci`), runs `npm run build` and verifies `openapi.json`, runs unit tests and integration tests, builds the Docker image, and uploads `cookcraft-api-dist.zip` as a deployable artifact.
3. **CD Job (`cd`):** Gated by `needs: ci` and `if: github.ref == 'refs/heads/main'` — downloads the artifact, publishes the Docker image to **GitHub Container Registry (GHCR)**, starts the deployed container to run `/health` verification, and optionally triggers a **Render** deploy hook if `RENDER_DEPLOY_HOOK_URL` is set.

---

## 3. Demonstrate the Pipeline Deploying a Small Change

1. Make a small, visible change — for example, in `src/app.js`, change the `/health` message or add a minor comment/version note (keep tests passing!).
   *(Tip: if you change `/health`'s `"Server is healthy"` text, keep `"Server is healthy"` in the string so the test assertion and health check still pass!)*
2. Commit and push to `main`:
   ```powershell
   git add .
   git commit -m "Demo: trigger CI/CD pipeline with small change"
   git push origin main
   ```
3. Open your GitHub repository → **Actions** tab → click the running **CookCraft API CI/CD** workflow:
   - Show the **CI - Build, Test & Package Artifact** job turning green ✓.
   - Show the **CD - Release, Deploy & Health Check** job starting *only after* CI passed.
   - Open the workflow summary page and point out the uploaded **`cookcraft-api-dist`** artifact.
   - Open the **Packages** tab on your repo/profile to show the published Docker image in **GHCR**.

---

## 4. Demonstrate Manual Trigger (`workflow_dispatch`)

1. Go to GitHub → **Actions** tab → **CookCraft API CI/CD**.
2. Click **Run workflow** → select **`main`** → click **Run workflow**.
3. Show that the pipeline starts manually on demand.

---

## 5. Bonus: Demonstrate the Branch Gate (`feature/*` vs `main`)

1. Create a feature branch and push:
   ```powershell
   git checkout -b feature/demo-check
   git commit --allow-empty -m "Test CI-only on feature branch"
   git push -u origin feature/demo-check
   ```
2. Open the **Actions** tab and show that **CI runs**, while **CD is skipped** because the branch is not `main`.
3. Switch back to `main`:
   ```powershell
   git checkout main
   ```

---

## 6. Bonus: Local Website & Swagger UI Check

```powershell
npm run dev
```

- **Website:** http://localhost:5000
- **Swagger UI:** http://localhost:5000/api-docs
- **Health Check:** http://localhost:5000/health