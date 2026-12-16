require("dotenv").config();

const express = require("express");
const mongoose = require("mongoose");
const cors = require("cors");
const connectToDatabase = require("./config/db");
const errorHandler = require("./middleware/errorHandler");
const reportRoutes = require("./routes/reportRoutes");

const app = express();
const port = Number(process.env.PORT) || 3000;

app.disable("x-powered-by");
app.use(cors());
app.use(express.json({ limit: "1mb" }));

app.get("/health", (req, res) => {
  const connected = mongoose.connection.readyState === 1;
  res.status(connected ? 200 : 503).json({
    status: connected ? "ok" : "unavailable",
    database: connected ? "connected" : "disconnected"
  });
});

app.use("/api/reports", reportRoutes);
app.use((req, res) => {
  res.status(404).json({ error: "Route not found" });
});
app.use(errorHandler);

async function startServer() {
  await connectToDatabase();
  return app.listen(port, () => {
    console.log(`LogSentinel API listening on port ${port}`);
  });
}

if (require.main === module) {
  startServer().catch((error) => {
    console.error("Failed to start LogSentinel API:", error.message);
    process.exitCode = 1;
  });
}

module.exports = { app, startServer };
