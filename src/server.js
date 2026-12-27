require("dotenv").config();
const app = require("./app");
const { initDatabase } = require("./db/database");

const PORT = Number(process.env.PORT) || 5000;

// Ensure SQLite database and recipes table exist before accepting traffic.
initDatabase();

app.listen(PORT, () => {
  console.log(`CookCraft website running at http://localhost:${PORT}`);
  console.log(`Recipes API available at http://localhost:${PORT}/api/v1/recipes`);
  console.log(`Swagger UI available at http://localhost:${PORT}/api-docs`);
});
