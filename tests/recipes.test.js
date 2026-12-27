const { describe, it, before, after, beforeEach } = require("node:test");
const assert = require("node:assert/strict");
const fs = require("node:fs");
const os = require("node:os");
const path = require("node:path");

const tempDir = fs.mkdtempSync(path.join(os.tmpdir(), "cookcraft-api-test-"));
process.env.DB_PATH = path.join(tempDir, "test_cookcraft.db");
process.env.NODE_ENV = "test";

const app = require("../src/app");
const { getDb, closeDb } = require("../src/db/database");

const SAMPLE_RECIPE = {
  name: "Chicken Adobo",
  description: "Classic Filipino dish braised in soy sauce, vinegar, and garlic.",
  category: "Dinner",
  ingredients: [
    "1 kg chicken thighs",
    "1/2 cup soy sauce",
    "1/3 cup cane vinegar",
    "6 cloves garlic, crushed",
    "2 bay leaves",
  ],
  instructions:
    "1. Marinate chicken in soy sauce and garlic.\n" +
    "2. Simmer with bay leaves until tender.\n" +
    "3. Add vinegar and simmer uncovered for 10 minutes.",
  prep_time: 15,
  cook_time: 35,
  servings: 4,
};

let server;
let baseUrl;

before(async () => {
  await new Promise((resolve) => {
    server = app.listen(0, "127.0.0.1", () => {
      const addr = server.address();
      baseUrl = `http://127.0.0.1:${addr.port}`;
      resolve();
    });
  });
});

beforeEach(() => {
  getDb().exec("DELETE FROM recipes");
});

after(async () => {
  await new Promise((resolve) => server.close(resolve));
  closeDb();
  fs.rmSync(tempDir, { recursive: true, force: true });
});

async function createRecipe(payload = SAMPLE_RECIPE) {
  const res = await fetch(`${baseUrl}/api/v1/recipes`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(payload),
  });
  return { res, body: await res.json() };
}

describe("CookCraft API (Node.js / Express / SQLite)", () => {
  it("GET /, /api, /health, /openapi.json, and /api-docs return 200 OK", async () => {
    const siteRes = await fetch(`${baseUrl}/`);
    assert.equal(siteRes.status, 200);
    assert.match(await siteRes.text(), /CookCraft/);

    const apiRes = await fetch(`${baseUrl}/api`);
    assert.equal(apiRes.status, 200);
    const apiBody = await apiRes.json();
    assert.equal(apiBody.success, true);
    assert.equal(apiBody.docs, "/api-docs");

    const healthRes = await fetch(`${baseUrl}/health`);
    assert.equal(healthRes.status, 200);
    assert.equal((await healthRes.json()).message, "Server is healthy");

    const specRes = await fetch(`${baseUrl}/openapi.json`);
    assert.equal(specRes.status, 200);
    const spec = await specRes.json();
    assert.equal(spec.openapi, "3.0.3");
    assert.ok(spec.paths["/api/v1/recipes"]);

    const docsRes = await fetch(`${baseUrl}/api-docs/`);
    assert.equal(docsRes.status, 200);
    assert.match(await docsRes.text(), /swagger/i);
  });

  it("POST /api/v1/recipes creates a recipe and returns 201 with Location header", async () => {
    const { res, body } = await createRecipe({
      ...SAMPLE_RECIPE,
      name: "  Chicken Adobo  ",
      ingredients: ["  1 kg chicken thighs  ", "1/2 cup soy sauce"],
    });

    assert.equal(res.status, 201);
    assert.equal(body.success, true);
    assert.equal(body.message, "Recipe added successfully");
    assert.equal(res.headers.get("location"), `/api/v1/recipes/${body.data.id}`);
    assert.match(body.data.id, /^[0-9a-f-]{36}$/i);
    assert.equal(body.data.name, "Chicken Adobo");
    assert.deepEqual(body.data.ingredients, ["1 kg chicken thighs", "1/2 cup soy sauce"]);
    assert.ok(body.data.created_at);
    assert.ok(body.data.updated_at);
  });

  it("GET /api/v1/recipes supports listing, filtering, search, and sorting", async () => {
    await createRecipe(SAMPLE_RECIPE);
    await createRecipe({
      ...SAMPLE_RECIPE,
      name: "Garlic Pancakes",
      description: "Fluffy morning breakfast pancakes.",
      category: "Breakfast",
      prep_time: 10,
      cook_time: 15,
      servings: 2,
    });
    await createRecipe({
      ...SAMPLE_RECIPE,
      name: "Mango Float",
      description: "Chilled sweet mango dessert.",
      category: "Dessert",
      prep_time: 20,
      cook_time: 0,
      servings: 6,
    });

    const allRes = await fetch(`${baseUrl}/api/v1/recipes`);
    const allBody = await allRes.json();
    assert.equal(allRes.status, 200);
    assert.equal(allBody.count, 3);

    const catRes = await fetch(`${baseUrl}/api/v1/recipes?category=breakfast`);
    const catBody = await catRes.json();
    assert.equal(catRes.status, 200);
    assert.equal(catBody.count, 1);
    assert.equal(catBody.data[0].name, "Garlic Pancakes");

    const searchRes = await fetch(`${baseUrl}/api/v1/recipes?search=mango`);
    const searchBody = await searchRes.json();
    assert.equal(searchRes.status, 200);
    assert.equal(searchBody.count, 1);
    assert.equal(searchBody.data[0].name, "Mango Float");

    const sortRes = await fetch(`${baseUrl}/api/v1/recipes?sort=prep_time&order=asc`);
    const sortBody = await sortRes.json();
    assert.equal(sortRes.status, 200);
    assert.deepEqual(
      sortBody.data.map((r) => r.name),
      ["Garlic Pancakes", "Chicken Adobo", "Mango Float"]
    );
  });

  it("GET /api/v1/recipes/stats returns total, average time, and category counts", async () => {
    await createRecipe(SAMPLE_RECIPE); // 50 min
    await createRecipe({ ...SAMPLE_RECIPE, name: "Pork Sinigang", prep_time: 20, cook_time: 40 }); // 60 min
    await createRecipe({ ...SAMPLE_RECIPE, name: "Mango Float", category: "Dessert", prep_time: 20, cook_time: 0 }); // 20 min

    const res = await fetch(`${baseUrl}/api/v1/recipes/stats`);
    const body = await res.json();
    assert.equal(res.status, 200);
    assert.equal(body.success, true);
    assert.equal(body.data.total, 3);
    assert.equal(body.data.average_total_time_minutes, 43.3);
    assert.deepEqual(body.data.by_category, { Dinner: 2, Dessert: 1 });
  });

  it("GET /api/v1/recipes/:id retrieves one recipe and handles invalid/missing IDs", async () => {
    const { body: created } = await createRecipe();

    const okRes = await fetch(`${baseUrl}/api/v1/recipes/${created.data.id}`);
    assert.equal(okRes.status, 200);
    assert.equal((await okRes.json()).data.name, "Chicken Adobo");

    const badIdRes = await fetch(`${baseUrl}/api/v1/recipes/not-a-uuid`);
    assert.equal(badIdRes.status, 400);
    assert.match((await badIdRes.json()).message, /UUID/i);

    const missingRes = await fetch(`${baseUrl}/api/v1/recipes/550e8400-e29b-41d4-a716-446655440000`);
    assert.equal(missingRes.status, 404);
    assert.equal((await missingRes.json()).message, "Recipe not found");
  });

  it("PUT /api/v1/recipes/:id replaces all fields and updates updated_at", async () => {
    const { body: created } = await createRecipe();
    await new Promise((r) => setTimeout(r, 10));

    const res = await fetch(`${baseUrl}/api/v1/recipes/${created.data.id}`, {
      method: "PUT",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        ...SAMPLE_RECIPE,
        name: "Pork Sinigang",
        servings: 6,
      }),
    });
    const body = await res.json();
    assert.equal(res.status, 200);
    assert.equal(body.data.id, created.data.id);
    assert.equal(body.data.name, "Pork Sinigang");
    assert.equal(body.data.servings, 6);
    assert.equal(body.data.created_at, created.data.created_at);
    assert.notEqual(body.data.updated_at, created.data.updated_at);
  });

  it("PATCH /api/v1/recipes/:id updates only provided fields and rejects empty body", async () => {
    const { body: created } = await createRecipe();

    const okRes = await fetch(`${baseUrl}/api/v1/recipes/${created.data.id}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ servings: 8, cook_time: 40 }),
    });
    const okBody = await okRes.json();
    assert.equal(okRes.status, 200);
    assert.equal(okBody.data.servings, 8);
    assert.equal(okBody.data.cook_time, 40);
    assert.equal(okBody.data.name, SAMPLE_RECIPE.name);

    const emptyRes = await fetch(`${baseUrl}/api/v1/recipes/${created.data.id}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({}),
    });
    assert.equal(emptyRes.status, 400);
    assert.equal((await emptyRes.json()).success, false);
  });

  it("DELETE /api/v1/recipes/:id deletes the recipe and returns deleted data", async () => {
    const { body: created } = await createRecipe();

    const delRes = await fetch(`${baseUrl}/api/v1/recipes/${created.data.id}`, {
      method: "DELETE",
    });
    const delBody = await delRes.json();
    assert.equal(delRes.status, 200);
    assert.equal(delBody.message, "Recipe deleted successfully");
    assert.equal(delBody.data.id, created.data.id);

    const afterRes = await fetch(`${baseUrl}/api/v1/recipes/${created.data.id}`);
    assert.equal(afterRes.status, 404);
  });

  it("POST returns 400 with field errors for invalid recipe payloads", async () => {
    const badPayloads = [
      { ...SAMPLE_RECIPE, name: "   " },
      { ...SAMPLE_RECIPE, ingredients: [] },
      { ...SAMPLE_RECIPE, ingredients: ["Salt", "  "] },
      { ...SAMPLE_RECIPE, prep_time: -5 },
      { ...SAMPLE_RECIPE, servings: 0 },
      { name: "Incomplete" },
    ];

    for (const payload of badPayloads) {
      const { res, body } = await createRecipe(payload);
      assert.equal(res.status, 400);
      assert.equal(body.success, false);
      assert.equal(body.message, "Invalid recipe details");
      assert.ok(Array.isArray(body.errors) && body.errors.length >= 1);
    }
  });

  it("Handles invalid JSON body (400), invalid query param (400), and unknown routes (404)", async () => {
    const badJsonRes = await fetch(`${baseUrl}/api/v1/recipes`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: "{bad json",
    });
    assert.equal(badJsonRes.status, 400);
    assert.equal((await badJsonRes.json()).message, "The request body is not valid JSON.");

    const badQueryRes = await fetch(`${baseUrl}/api/v1/recipes?order=sideways`);
    assert.equal(badQueryRes.status, 400);
    assert.equal((await badQueryRes.json()).message, "Invalid query parameters");

    const unknownRes = await fetch(`${baseUrl}/api/v1/unknown-route`);
    assert.equal(unknownRes.status, 404);
    assert.match((await unknownRes.json()).message, /Route not found/i);
  });
});
