const UUID_REGEX =
  /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

const ALLOWED_SORT_FIELDS = new Set([
  "name",
  "category",
  "prep_time",
  "cook_time",
  "servings",
  "created_at",
]);

const ALLOWED_ORDERS = new Set(["asc", "desc"]);

function isPlainObject(value) {
  return value !== null && typeof value === "object" && !Array.isArray(value);
}

function validateUuidParam(req, res, next) {
  const { id } = req.params;
  if (!UUID_REGEX.test(id)) {
    return res.status(400).json({
      success: false,
      message: "Invalid recipe ID. The ID must be a UUID.",
    });
  }
  return next();
}

function validateQueryParams(req, res, next) {
  const { category, search, sort, order } = req.query;
  const errors = [];

  if (category !== undefined && (typeof category !== "string" || category.trim().length === 0 || category.trim().length > 60)) {
    errors.push({
      field: "category",
      message: "category must be a non-empty string up to 60 characters.",
    });
  }

  if (search !== undefined && (typeof search !== "string" || search.trim().length === 0 || search.trim().length > 100)) {
    errors.push({
      field: "search",
      message: "search must be a non-empty string up to 100 characters.",
    });
  }

  if (sort !== undefined && !ALLOWED_SORT_FIELDS.has(String(sort))) {
    errors.push({
      field: "sort",
      message: `sort must be one of: ${Array.from(ALLOWED_SORT_FIELDS).join(", ")}.`,
    });
  }

  if (order !== undefined && !ALLOWED_ORDERS.has(String(order).toLowerCase())) {
    errors.push({
      field: "order",
      message: "order must be either asc or desc.",
    });
  }

  if (errors.length > 0) {
    return res.status(400).json({
      success: false,
      message: "Invalid query parameters",
      errors,
    });
  }

  return next();
}

function validateStringField(body, field, maxLen, required, errors, cleaned) {
  const hasField = Object.prototype.hasOwnProperty.call(body, field);
  if (!hasField) {
    if (required) {
      errors.push({ field, message: `${field} is required.` });
    }
    return;
  }

  const value = body[field];
  if (typeof value !== "string") {
    errors.push({ field, message: `${field} must be text.` });
    return;
  }

  const trimmed = value.trim();
  if (!trimmed) {
    errors.push({ field, message: `${field} cannot be blank.` });
    return;
  }

  if (trimmed.length > maxLen) {
    errors.push({ field, message: `${field} must be at most ${maxLen} characters.` });
    return;
  }

  cleaned[field] = trimmed;
}

function validateIngredientsField(body, required, errors, cleaned) {
  const hasField = Object.prototype.hasOwnProperty.call(body, "ingredients");
  if (!hasField) {
    if (required) {
      errors.push({ field: "ingredients", message: "ingredients is required." });
    }
    return;
  }

  const value = body.ingredients;
  if (!Array.isArray(value) || value.length === 0) {
    errors.push({
      field: "ingredients",
      message: "ingredients must be a non-empty list of text items.",
    });
    return;
  }

  const items = [];
  for (let i = 0; i < value.length; i += 1) {
    if (typeof value[i] !== "string" || !value[i].trim()) {
      errors.push({
        field: `ingredients[${i}]`,
        message: "Each ingredient must be a non-empty string.",
      });
    } else {
      items.push(value[i].trim());
    }
  }

  if (items.length === value.length) {
    cleaned.ingredients = items;
  }
}

function validateIntegerField(body, field, min, max, required, errors, cleaned) {
  const hasField = Object.prototype.hasOwnProperty.call(body, field);
  if (!hasField) {
    if (required) {
      errors.push({ field, message: `${field} is required.` });
    }
    return;
  }

  const value = body[field];
  if (typeof value !== "number" || !Number.isInteger(value)) {
    errors.push({ field, message: `${field} must be a whole number.` });
    return;
  }

  if (value < min || value > max) {
    errors.push({ field, message: `${field} must be between ${min} and ${max}.` });
    return;
  }

  cleaned[field] = value;
}

function validateRecipeBody({ partial = false } = {}) {
  return (req, res, next) => {
    if (!isPlainObject(req.body)) {
      return res.status(400).json({
        success: false,
        message: "Invalid recipe details",
        errors: [{ field: "body", message: "Request body must be a JSON object." }],
      });
    }

    const errors = [];
    const cleaned = {};
    const required = !partial;

    validateStringField(req.body, "name", 150, required, errors, cleaned);
    validateStringField(req.body, "description", 1000, required, errors, cleaned);
    validateStringField(req.body, "category", 60, required, errors, cleaned);
    validateIngredientsField(req.body, required, errors, cleaned);
    validateStringField(req.body, "instructions", 5000, required, errors, cleaned);
    validateIntegerField(req.body, "prep_time", 0, 10080, required, errors, cleaned);
    validateIntegerField(req.body, "cook_time", 0, 10080, required, errors, cleaned);
    validateIntegerField(req.body, "servings", 1, 1000, required, errors, cleaned);

    if (partial && Object.keys(cleaned).length === 0 && errors.length === 0) {
      return res.status(400).json({
        success: false,
        message: "Invalid recipe details",
        errors: [{ field: "body", message: "Provide at least one recipe field to update." }],
      });
    }

    if (errors.length > 0) {
      return res.status(400).json({
        success: false,
        message: "Invalid recipe details",
        errors,
      });
    }

    req.validatedRecipe = cleaned;
    return next();
  };
}

module.exports = {
  validateUuidParam,
  validateQueryParams,
  validateRecipeBody,
};
