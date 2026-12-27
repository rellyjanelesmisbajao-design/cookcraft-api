const express = require("express");
const {
  createRecipe,
  getAllRecipes,
  getRecipeStats,
  getRecipeById,
  updateRecipe,
  patchRecipe,
  deleteRecipe,
} = require("../controllers/recipeController");
const {
  validateUuidParam,
  validateQueryParams,
  validateRecipeBody,
} = require("../middleware/validateRecipe");

const router = express.Router();

// Collection routes
router.post("/", validateRecipeBody({ partial: false }), createRecipe);
router.get("/", validateQueryParams, getAllRecipes);

// Stats route must come before "/:id" so Express does not treat "stats" as an ID.
router.get("/stats", getRecipeStats);

// Item routes
router.get("/:id", validateUuidParam, getRecipeById);
router.put("/:id", validateUuidParam, validateRecipeBody({ partial: false }), updateRecipe);
router.patch("/:id", validateUuidParam, validateRecipeBody({ partial: true }), patchRecipe);
router.delete("/:id", validateUuidParam, deleteRecipe);

module.exports = router;
