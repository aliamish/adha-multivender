// backend/server.js

require("dotenv").config({ path: "./backend/config/.env" });
const app = require("./app");
const connectDatabase = require("./db/Database");

const PORT = process.env.PORT || 8000;

// Connect to MongoDB
connectDatabase();

app.listen(PORT, () => {
  console.log(`🚀 Server running on http://localhost:${PORT}`);
});
