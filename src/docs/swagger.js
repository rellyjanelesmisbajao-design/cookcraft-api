const sampleRecipeInput = {
  name: "Chicken Adobo",
  description: "A classic Filipino savory dish braised in soy sauce, vinegar, and garlic.",
  category: "Dinner",
  ingredients: [
    "1 kg chicken thighs",
    "1/2 cup soy sauce",
    "1/3 cup cane vinegar",
    "6 cloves garlic, crushed",
    "2 bay leaves",
  ],
  instructions:
    "1. Marinate chicken in soy sauce and garlic for 30 minutes.\n" +
    "2. Simmer with bay leaves for 25 minutes until tender.\n" +
    "3. Add vinegar and simmer uncovered for 10 more minutes.",
  prep_time: 15,
  cook_time: 35,
  servings: 4,
};

const sampleRecipeOutput = {
  id: "550e8400-e29b-41d4-a716-446655440000",
  ...sampleRecipeInput,
  created_at: "2026-12-27T12:55:00.000Z",
  updated_at: "2026-12-27T12:55:00.000Z",
};

const swaggerSpec = {
  openapi: "3.0.3",
  info: {
    title: "CookCraft API",
    version: "1.0.0",
    description:
      "A RESTful Recipe Management System built with Node.js, Express, and SQLite. " +
      "Supports creating, reading, updating (PUT/PATCH), deleting, searching, filtering, " +
      "sorting, and viewing recipe statistics under the versioned /api/v1/recipes resource.",
  },
  servers: [
    {
      url: "http://localhost:5000",
      description: "Local development server",
    },
  ],
  tags: [
    { name: "Recipes", description: "CRUD operations and statistics for recipes" },
    { name: "General", description: "API welcome and health check endpoints" },
  ],
  paths: {
    "/api": {
      get: {
        tags: ["General"],
        summary: "API welcome message",
        responses: {
          200: {
            description: "Welcome metadata and helpful links",
            content: {
              "application/json": {
                example: {
                  success: true,
                  message: "Welcome to CookCraft API - A RESTful Recipe Management System",
                  version: "1.0.0",
                  website: "/",
                  docs: "/api-docs",
                  openapi: "/openapi.json",
                  recipes_endpoint: "/api/v1/recipes",
                  health: "/health",
                },
              },
            },
          },
        },
      },
    },
    "/health": {
      get: {
        tags: ["General"],
        summary: "Health check",
        responses: {
          200: {
            description: "Server is running properly",
            content: {
              "application/json": {
                example: {
                  success: true,
                  message: "Server is healthy",
                },
              },
            },
          },
        },
      },
    },
    "/api/v1/recipes": {
      post: {
        tags: ["Recipes"],
        summary: "Add a recipe",
        requestBody: {
          required: true,
          content: {
            "application/json": {
              schema: { $ref: "#/components/schemas/RecipeInput" },
              example: sampleRecipeInput,
            },
          },
        },
        responses: {
          201: {
            description: "Recipe added successfully",
            headers: {
              Location: {
                description: "URL of the newly created recipe",
                schema: { type: "string" },
              },
            },
            content: {
              "application/json": {
                schema: { $ref: "#/components/schemas/RecipeSuccessResponse" },
                example: {
                  success: true,
                  message: "Recipe added successfully",
                  data: sampleRecipeOutput,
                },
              },
            },
          },
          400: { $ref: "#/components/responses/BadRequestValidation" },
          500: { $ref: "#/components/responses/InternalError" },
        },
      },
      get: {
        tags: ["Recipes"],
        summary: "Get all recipes",
        parameters: [
          {
            name: "search",
            in: "query",
            required: false,
            schema: { type: "string", maxLength: 100 },
            description: "Search text in recipe name or description (case-insensitive).",
          },
          {
            name: "category",
            in: "query",
            required: false,
            schema: { type: "string", maxLength: 60 },
            description: "Filter by exact category name (case-insensitive).",
          },
          {
            name: "sort",
            in: "query",
            required: false,
            schema: {
              type: "string",
              enum: ["name", "category", "prep_time", "cook_time", "servings", "created_at"],
              default: "created_at",
            },
            description: "Field to sort results by.",
          },
          {
            name: "order",
            in: "query",
            required: false,
            schema: { type: "string", enum: ["asc", "desc"], default: "desc" },
            description: "Sort direction (asc or desc).",
          },
        ],
        responses: {
          200: {
            description: "Recipes retrieved successfully",
            content: {
              "application/json": {
                schema: { $ref: "#/components/schemas/RecipeListResponse" },
                example: {
                  success: true,
                  message: "Recipes retrieved successfully",
                  count: 1,
                  data: [sampleRecipeOutput],
                },
              },
            },
          },
          400: { $ref: "#/components/responses/BadRequestQuery" },
          500: { $ref: "#/components/responses/InternalError" },
        },
      },
    },
    "/api/v1/recipes/stats": {
      get: {
        tags: ["Recipes"],
        summary: "Get recipe statistics",
        responses: {
          200: {
            description: "Recipe statistics retrieved successfully",
            content: {
              "application/json": {
                schema: { $ref: "#/components/schemas/StatsResponse" },
                example: {
                  success: true,
                  message: "Recipe statistics retrieved successfully",
                  data: {
                    total: 3,
                    average_total_time_minutes: 38.3,
                    by_category: {
                      Dinner: 2,
                      Breakfast: 1,
                    },
                  },
                },
              },
            },
          },
          500: { $ref: "#/components/responses/InternalError" },
        },
      },
    },
    "/api/v1/recipes/{id}": {
      get: {
        tags: ["Recipes"],
        summary: "Get one recipe",
        parameters: [{ $ref: "#/components/parameters/RecipeId" }],
        responses: {
          200: {
            description: "Recipe retrieved successfully",
            content: {
              "application/json": {
                schema: { $ref: "#/components/schemas/RecipeSuccessResponse" },
                example: {
                  success: true,
                  message: "Recipe retrieved successfully",
                  data: sampleRecipeOutput,
                },
              },
            },
          },
          400: { $ref: "#/components/responses/BadRequestId" },
          404: { $ref: "#/components/responses/NotFound" },
          500: { $ref: "#/components/responses/InternalError" },
        },
      },
      put: {
        tags: ["Recipes"],
        summary: "Update a recipe (full replace)",
        parameters: [{ $ref: "#/components/parameters/RecipeId" }],
        requestBody: {
          required: true,
          content: {
            "application/json": {
              schema: { $ref: "#/components/schemas/RecipeInput" },
              example: {
                ...sampleRecipeInput,
                name: "Pork Sinigang",
                description: "Tamarind-based sour soup with pork and vegetables.",
                ingredients: ["500g pork belly", "1 packet sinigang mix", "2 tomatoes"],
                instructions: "1. Boil pork until tender.\n2. Add vegetables and tamarind mix.",
                prep_time: 20,
                cook_time: 45,
                servings: 5,
              },
            },
          },
        },
        responses: {
          200: {
            description: "Recipe updated successfully",
            content: {
              "application/json": {
                schema: { $ref: "#/components/schemas/RecipeSuccessResponse" },
              },
            },
          },
          400: { $ref: "#/components/responses/BadRequestValidation" },
          404: { $ref: "#/components/responses/NotFound" },
          500: { $ref: "#/components/responses/InternalError" },
        },
      },
      patch: {
        tags: ["Recipes"],
        summary: "Partially update a recipe",
        parameters: [{ $ref: "#/components/parameters/RecipeId" }],
        requestBody: {
          required: true,
          content: {
            "application/json": {
              schema: { $ref: "#/components/schemas/RecipePatchInput" },
              example: { servings: 6, cook_time: 40 },
            },
          },
        },
        responses: {
          200: {
            description: "Recipe updated successfully",
            content: {
              "application/json": {
                schema: { $ref: "#/components/schemas/RecipeSuccessResponse" },
              },
            },
          },
          400: { $ref: "#/components/responses/BadRequestValidation" },
          404: { $ref: "#/components/responses/NotFound" },
          500: { $ref: "#/components/responses/InternalError" },
        },
      },
      delete: {
        tags: ["Recipes"],
        summary: "Delete a recipe",
        parameters: [{ $ref: "#/components/parameters/RecipeId" }],
        responses: {
          200: {
            description: "Recipe deleted successfully",
            content: {
              "application/json": {
                schema: { $ref: "#/components/schemas/RecipeSuccessResponse" },
                example: {
                  success: true,
                  message: "Recipe deleted successfully",
                  data: sampleRecipeOutput,
                },
              },
            },
          },
          400: { $ref: "#/components/responses/BadRequestId" },
          404: { $ref: "#/components/responses/NotFound" },
          500: { $ref: "#/components/responses/InternalError" },
        },
      },
    },
  },
  components: {
    parameters: {
      RecipeId: {
        name: "id",
        in: "path",
        required: true,
        description: "UUID of the recipe",
        schema: { type: "string", format: "uuid" },
      },
    },
    schemas: {
      RecipeInput: {
        type: "object",
        required: [
          "name",
          "description",
          "category",
          "ingredients",
          "instructions",
          "prep_time",
          "cook_time",
          "servings",
        ],
        properties: {
          name: { type: "string", minLength: 1, maxLength: 150 },
          description: { type: "string", minLength: 1, maxLength: 1000 },
          category: { type: "string", minLength: 1, maxLength: 60 },
          ingredients: {
            type: "array",
            minItems: 1,
            items: { type: "string", minLength: 1 },
          },
          instructions: { type: "string", minLength: 1, maxLength: 5000 },
          prep_time: { type: "integer", minimum: 0, maximum: 10080, description: "Minutes" },
          cook_time: { type: "integer", minimum: 0, maximum: 10080, description: "Minutes" },
          servings: { type: "integer", minimum: 1, maximum: 1000 },
        },
      },
      RecipePatchInput: {
        type: "object",
        minProperties: 1,
        properties: {
          name: { type: "string", minLength: 1, maxLength: 150 },
          description: { type: "string", minLength: 1, maxLength: 1000 },
          category: { type: "string", minLength: 1, maxLength: 60 },
          ingredients: {
            type: "array",
            minItems: 1,
            items: { type: "string", minLength: 1 },
          },
          instructions: { type: "string", minLength: 1, maxLength: 5000 },
          prep_time: { type: "integer", minimum: 0, maximum: 10080 },
          cook_time: { type: "integer", minimum: 0, maximum: 10080 },
          servings: { type: "integer", minimum: 1, maximum: 1000 },
        },
      },
      Recipe: {
        allOf: [
          {
            type: "object",
            properties: {
              id: { type: "string", format: "uuid" },
            },
          },
          { $ref: "#/components/schemas/RecipeInput" },
          {
            type: "object",
            properties: {
              created_at: { type: "string", format: "date-time" },
              updated_at: { type: "string", format: "date-time" },
            },
          },
        ],
      },
      RecipeSuccessResponse: {
        type: "object",
        properties: {
          success: { type: "boolean", example: true },
          message: { type: "string" },
          data: { $ref: "#/components/schemas/Recipe" },
        },
      },
      RecipeListResponse: {
        type: "object",
        properties: {
          success: { type: "boolean", example: true },
          message: { type: "string" },
          count: { type: "integer" },
          data: {
            type: "array",
            items: { $ref: "#/components/schemas/Recipe" },
          },
        },
      },
      StatsResponse: {
        type: "object",
        properties: {
          success: { type: "boolean", example: true },
          message: { type: "string" },
          data: {
            type: "object",
            properties: {
              total: { type: "integer" },
              average_total_time_minutes: { type: "number" },
              by_category: {
                type: "object",
                additionalProperties: { type: "integer" },
              },
            },
          },
        },
      },
      FieldError: {
        type: "object",
        properties: {
          field: { type: "string" },
          message: { type: "string" },
        },
      },
    },
    responses: {
      BadRequestValidation: {
        description: "Invalid recipe details or invalid JSON / UUID",
        content: {
          "application/json": {
            example: {
              success: false,
              message: "Invalid recipe details",
              errors: [{ field: "servings", message: "servings must be between 1 and 1000." }],
            },
          },
        },
      },
      BadRequestQuery: {
        description: "Invalid query parameters",
        content: {
          "application/json": {
            example: {
              success: false,
              message: "Invalid query parameters",
              errors: [{ field: "order", message: "order must be either asc or desc." }],
            },
          },
        },
      },
      BadRequestId: {
        description: "Invalid recipe ID (must be a UUID)",
        content: {
          "application/json": {
            example: {
              success: false,
              message: "Invalid recipe ID. The ID must be a UUID.",
            },
          },
        },
      },
      NotFound: {
        description: "Recipe not found",
        content: {
          "application/json": {
            example: {
              success: false,
              message: "Recipe not found",
            },
          },
        },
      },
      InternalError: {
        description: "Unexpected server or database error",
        content: {
          "application/json": {
            example: {
              success: false,
              message: "Something went wrong on the server. Please try again later.",
            },
          },
        },
      },
    },
  },
};

module.exports = swaggerSpec;
