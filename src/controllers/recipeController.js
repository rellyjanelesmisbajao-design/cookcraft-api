const crypto = require("crypto");
const { getDb } = require("../db/database");

function formatRecipeRow(row) {
  if (!row) return null;
  return {
    id: row.id,
    name: row.name,
    description: row.description,
    category: row.category,
    ingredients: JSON.parse(row.ingredients),
    instructions: row.instructions,
    prep_time: row.prep_time,
    cook_time: row.cook_time,
    servings: row.servings,
    created_at: row.created_at,
    updated_at: row.updated_at,
  };
}

function createRecipe(req, res, next) {
  try {
    const db = getDb();
    const now = new Date().toISOString();
    const id = crypto.randomUUID();
    const data = req.validatedRecipe;

    db.prepare(`
      INSERT INTO recipes (
        id, name, description, category, ingredients, instructions,
        prep_time, cook_time, servings, created_at, updated_at
      ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
    `).run(
      id,
      data.name,
      data.description,
      data.category,
      JSON.stringify(data.ingredients),
      data.instructions,
      data.prep_time,
      data.cook_time,
      data.servings,
      now,
      now
    );

    const created = formatRecipeRow(
      db.prepare("SELECT * FROM recipes WHERE id = ?").get(id)
    );

    res.set("Location", `/api/v1/recipes/${id}`);
    return res.status(201).json({
      success: true,
      message: "Recipe added successfully",
      data: created,
    });
  } catch (err) {
    return next(err);
  }
}

function getAllRecipes(req, res, next) {
  try {
    const db = getDb();
    const { category, search, sort = "created_at", order = "desc" } = req.query;

    const conditions = [];
    const params = [];

    if (category) {
      conditions.push("LOWER(category) = LOWER(?)");
      params.push(category.trim());
    }

    if (search) {
      const pattern = `%${search.trim().toLowerCase()}%`;
      conditions.push("(LOWER(name) LIKE ? OR LOWER(description) LIKE ?)");
      params.push(pattern, pattern);
    }

    const whereClause = conditions.length > 0 ? `WHERE ${conditions.join(" AND ")}` : "";
    const sortDir = String(order).toLowerCase() === "asc" ? "ASC" : "DESC";
    const allowedColumns = {
      name: "name",
      category: "category",
      prep_time: "prep_time",
      cook_time: "cook_time",
      servings: "servings",
      created_at: "created_at",
    };
    const sortColumn = allowedColumns[sort] || "created_at";

    const rows = db
      .prepare(`SELECT * FROM recipes ${whereClause} ORDER BY ${sortColumn} ${sortDir}`)
      .all(...params);

    const recipes = rows.map(formatRecipeRow);

    return res.status(200).json({
      success: true,
      message: "Recipes retrieved successfully",
      count: recipes.length,
      data: recipes,
    });
  } catch (err) {
    return next(err);
  }
}

function getRecipeStats(req, res, next) {
  try {
    const db = getDb();
    const totals = db
      .prepare(`
        SELECT
          COUNT(*) AS total,
          COALESCE(ROUND(AVG(prep_time + cook_time), 1), 0) AS average_total_time_minutes
        FROM recipes
      `)
      .get();

    const categoryRows = db
      .prepare(`
        SELECT category, COUNT(*) AS count
        FROM recipes
        GROUP BY category
        ORDER BY count DESC, category ASC
      `)
      .all();

    const byCategory = {};
    for (const row of categoryRows) {
      byCategory[row.category] = row.count;
    }

    return res.status(200).json({
      success: true,
      message: "Recipe statistics retrieved successfully",
      data: {
        total: totals.total,
        average_total_time_minutes: totals.average_total_time_minutes,
        by_category: byCategory,
      },
    });
  } catch (err) {
    return next(err);
  }
}

function getRecipeById(req, res, next) {
  try {
    const db = getDb();
    const recipe = formatRecipeRow(
      db.prepare("SELECT * FROM recipes WHERE id = ?").get(req.params.id)
    );

    if (!recipe) {
      return res.status(404).json({
        success: false,
        message: "Recipe not found",
      });
    }

    return res.status(200).json({
      success: true,
      message: "Recipe retrieved successfully",
      data: recipe,
    });
  } catch (err) {
    return next(err);
  }
}

function updateRecipe(req, res, next) {
  try {
    const db = getDb();
    const existing = db.prepare("SELECT * FROM recipes WHERE id = ?").get(req.params.id);

    if (!existing) {
      return res.status(404).json({
        success: false,
        message: "Recipe not found",
      });
    }

    const now = new Date().toISOString();
    const data = req.validatedRecipe;

    db.prepare(`
      UPDATE recipes
      SET name = ?, description = ?, category = ?, ingredients = ?, instructions = ?,
          prep_time = ?, cook_time = ?, servings = ?, updated_at = ?
      WHERE id = ?
    `).run(
      data.name,
      data.description,
      data.category,
      JSON.stringify(data.ingredients),
      data.instructions,
      data.prep_time,
      data.cook_time,
      data.servings,
      now,
      req.params.id
    );

    const updated = formatRecipeRow(
      db.prepare("SELECT * FROM recipes WHERE id = ?").get(req.params.id)
    );

    return res.status(200).json({
      success: true,
      message: "Recipe updated successfully",
      data: updated,
    });
  } catch (err) {
    return next(err);
  }
}

function patchRecipe(req, res, next) {
  try {
    const db = getDb();
    const existingRow = db.prepare("SELECT * FROM recipes WHERE id = ?").get(req.params.id);

    if (!existingRow) {
      return res.status(404).json({
        success: false,
        message: "Recipe not found",
      });
    }

    const existing = formatRecipeRow(existingRow);
    const merged = {
      ...existing,
      ...req.validatedRecipe,
      updated_at: new Date().toISOString(),
    };

    db.prepare(`
      UPDATE recipes
      SET name = ?, description = ?, category = ?, ingredients = ?, instructions = ?,
          prep_time = ?, cook_time = ?, servings = ?, updated_at = ?
      WHERE id = ?
    `).run(
      merged.name,
      merged.description,
      merged.category,
      JSON.stringify(merged.ingredients),
      merged.instructions,
      merged.prep_time,
      merged.cook_time,
      merged.servings,
      merged.updated_at,
      req.params.id
    );

    const updated = formatRecipeRow(
      db.prepare("SELECT * FROM recipes WHERE id = ?").get(req.params.id)
    );

    return res.status(200).json({
      success: true,
      message: "Recipe updated successfully",
      data: updated,
    });
  } catch (err) {
    return next(err);
  }
}

function deleteRecipe(req, res, next) {
  try {
    const db = getDb();
    const existing = formatRecipeRow(
      db.prepare("SELECT * FROM recipes WHERE id = ?").get(req.params.id)
    );

    if (!existing) {
      return res.status(404).json({
        success: false,
        message: "Recipe not found",
      });
    }

    db.prepare("DELETE FROM recipes WHERE id = ?").run(req.params.id);

    return res.status(200).json({
      success: true,
      message: "Recipe deleted successfully",
      data: existing,
    });
  } catch (err) {
    return next(err);
  }
}

module.exports = {
  createRecipe,
  getAllRecipes,
  getRecipeStats,
  getRecipeById,
  updateRecipe,
  patchRecipe,
  deleteRecipe,
};
