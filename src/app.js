const path = require("node:path");
const express = require("express");
const cors = require("cors");
const swaggerUi = require("swagger-ui-express");
const swaggerSpec = require("./docs/swagger");
const recipeRoutes = require("./routes/recipeRoutes");
const {
  invalidJsonHandler,
  notFoundHandler,
  globalErrorHandler,
} = require("./middleware/errorHandler");

const app = express();

// Core middleware
app.use(cors());
app.use(express.json());
app.use(invalidJsonHandler);

// Serve the CookCraft frontend website at http://localhost:5000
app.use(express.static(path.join(__dirname, "..", "public")));

// Interactive Swagger UI & raw OpenAPI 3.0.3 JSON
app.use("/api-docs", swaggerUi.serve, swaggerUi.setup(swaggerSpec));
app.get("/openapi.json", (req, res) => res.status(200).json(swaggerSpec));

// General API info & health check
app.get("/api", (req, res) => {
  return res.status(200).json({
    success: true,
    message: "Welcome to CookCraft API - A RESTful Recipe Management System",
    version: "1.0.0",
    website: "/",
    docs: "/api-docs",
    openapi: "/openapi.json",
    recipes_endpoint: "/api/v1/recipes",
    health: "/health",
  });
});

app.get("/health", (req, res) => {
  return res.status(200).json({
    success: true,
    message: "Server is healthy",
  });
});

// Versioned REST resource routes
app.use("/api/v1/recipes", recipeRoutes);

// 404 and 500 handlers (must be registered last)
app.use(notFoundHandler);
app.use(globalErrorHandler);

module.exports = app;
