const { describe, it } = require("node:test");
const assert = require("node:assert/strict");
const {
  validateUuidParam,
  validateQueryParams,
  validateRecipeBody,
} = require("../src/middleware/validateRecipe");
const {
  invalidJsonHandler,
  notFoundHandler,
  globalErrorHandler,
} = require("../src/middleware/errorHandler");

function createMockRes() {
  return {
    statusCode: null,
    body: null,
    status(code) {
      this.statusCode = code;
      return this;
    },
    json(payload) {
      this.body = payload;
      return this;
    },
  };
}

const VALID_RECIPE = {
  name: "  Chicken Adobo  ",
  description: "  Savory soy-vinegar braised chicken.  ",
  category: "Dinner",
  ingredients: ["  1 kg chicken thighs  ", "1/2 cup soy sauce"],
  instructions: "Simmer until tender.",
  prep_time: 15,
  cook_time: 35,
  servings: 4,
};

describe("Unit Tests — Validation & Error Middleware", () => {
  it("validateUuidParam allows valid UUID and calls next()", () => {
    const req = { params: { id: "550e8400-e29b-41d4-a716-446655440000" } };
    const res = createMockRes();
    let nextCalled = false;

    validateUuidParam(req, res, () => {
      nextCalled = true;
    });

    assert.equal(nextCalled, true);
    assert.equal(res.statusCode, null);
  });

  it("validateUuidParam rejects non-UUID with 400", () => {
    const req = { params: { id: "abc-123" } };
    const res = createMockRes();
    let nextCalled = false;

    validateUuidParam(req, res, () => {
      nextCalled = true;
    });

    assert.equal(nextCalled, false);
    assert.equal(res.statusCode, 400);
    assert.equal(res.body.success, false);
    assert.match(res.body.message, /UUID/i);
  });

  it("validateQueryParams accepts valid filters, sort, and order", () => {
    const req = {
      query: { category: "Dinner", search: "adobo", sort: "prep_time", order: "ASC" },
    };
    const res = createMockRes();
    let nextCalled = false;

    validateQueryParams(req, res, () => {
      nextCalled = true;
    });

    assert.equal(nextCalled, true);
  });

  it("validateQueryParams rejects invalid sort, order, and blank search", () => {
    const req = {
      query: { search: "   ", sort: "calories", order: "sideways" },
    };
    const res = createMockRes();

    validateQueryParams(req, res, () => {});

    assert.equal(res.statusCode, 400);
    assert.equal(res.body.success, false);
    assert.equal(res.body.errors.length, 3);
  });

  it("validateRecipeBody (full) trims valid recipe fields", () => {
    const middleware = validateRecipeBody({ partial: false });
    const req = { body: { ...VALID_RECIPE } };
    const res = createMockRes();
    let nextCalled = false;

    middleware(req, res, () => {
      nextCalled = true;
    });

    assert.equal(nextCalled, true);
    assert.equal(req.validatedRecipe.name, "Chicken Adobo");
    assert.equal(req.validatedRecipe.description, "Savory soy-vinegar braised chicken.");
    assert.deepEqual(req.validatedRecipe.ingredients, ["1 kg chicken thighs", "1/2 cup soy sauce"]);
  });

  it("validateRecipeBody (full) rejects non-integer times and zero servings", () => {
    const middleware = validateRecipeBody({ partial: false });
    const req = {
      body: { ...VALID_RECIPE, prep_time: 12.5, cook_time: -1, servings: 0 },
    };
    const res = createMockRes();

    middleware(req, res, () => {});

    assert.equal(res.statusCode, 400);
    assert.equal(res.body.success, false);
    assert.equal(res.body.errors.length, 3);
  });

  it("validateRecipeBody (partial) allows single field and rejects empty body", () => {
    const middleware = validateRecipeBody({ partial: true });

    const okReq = { body: { servings: 6 } };
    const okRes = createMockRes();
    let nextCalled = false;
    middleware(okReq, okRes, () => {
      nextCalled = true;
    });
    assert.equal(nextCalled, true);
    assert.deepEqual(okReq.validatedRecipe, { servings: 6 });

    const emptyReq = { body: {} };
    const emptyRes = createMockRes();
    middleware(emptyReq, emptyRes, () => {});
    assert.equal(emptyRes.statusCode, 400);
    assert.equal(emptyRes.body.errors[0].field, "body");
  });

  it("errorHandler middleware formats 400 JSON error, 404 route, and 500 safely", () => {
    const jsonRes = createMockRes();
    invalidJsonHandler({ type: "entity.parse.failed" }, {}, jsonRes, () => {});
    assert.equal(jsonRes.statusCode, 400);
    assert.equal(jsonRes.body.success, false);

    const notFoundRes = createMockRes();
    notFoundHandler({ method: "GET", originalUrl: "/api/v1/nope" }, notFoundRes);
    assert.equal(notFoundRes.statusCode, 404);
    assert.match(notFoundRes.body.message, /GET \/api\/v1\/nope/);

    const oldEnv = process.env.NODE_ENV;
    process.env.NODE_ENV = "test";
    const errRes = createMockRes();
    globalErrorHandler(new Error("Secret DB crash"), {}, errRes, () => {});
    process.env.NODE_ENV = oldEnv;
    assert.equal(errRes.statusCode, 500);
    assert.doesNotMatch(errRes.body.message, /Secret DB crash/);
  });
});