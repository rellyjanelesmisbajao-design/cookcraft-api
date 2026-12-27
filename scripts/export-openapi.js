const fs = require("fs");
const path = require("path");
const swaggerSpec = require("../src/docs/swagger");

const outputPath = path.join(__dirname, "..", "openapi.json");
fs.writeFileSync(outputPath, JSON.stringify(swaggerSpec, null, 2) + "\n", "utf8");
console.log(`Exported OpenAPI 3.0.3 specification to ${outputPath}`);
