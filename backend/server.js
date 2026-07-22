const express = require("express");
const cors = require("cors");
require("dotenv").config();

const pool = require("./config/db");
const authRoutes = require("./routes/authRoutes");
const setupRoutes = require("./routes/setupRoutes");
const { seedDemoUsers } = require("./controllers/authController");
const { createTables, seedData } = require("./controllers/setupController");
const studentsRoutes = require("./routes/studentsRoutes");
const portalRoutes = require("./routes/portalRoutes");
const debugRoutes = require("./routes/debugRoutes");
const teachersRoutes = require("./routes/teachersRoutes");
const attendanceRoutes = require("./routes/attendanceRoutes");
const assignmentsRoutes = require("./routes/assignmentsRoutes");
const parentsRoutes = require("./routes/parentsRoutes");
const notificationsRoutes = require("./routes/notificationsRoutes");
const placementsRoutes = require("./routes/placementsRoutes");

const app = express();

// Middleware
app.use(cors());
app.use(express.json());

// Test Database Connection Route
app.get("/", async (req, res) => {
  try {
    const result = await pool.query("SELECT NOW()");
    res.json({
      message: "Backend Running",
      databaseTime: result.rows[0].now,
    });
  } catch (error) {
    res.status(500).json({
      error: error.message,
    });
  }
});

// Authentication Routes
app.use("/api/auth", authRoutes);

// Setup route to create tables (call once)
app.use("/api/setup", setupRoutes);

// Students API
app.use("/api/students", studentsRoutes);
app.use("/api/portal", portalRoutes);
app.use("/api/debug", debugRoutes);
app.use("/api/teachers", teachersRoutes);
app.use("/api/attendance", attendanceRoutes);
app.use("/api/assignments", assignmentsRoutes);
app.use("/api/parents", parentsRoutes);
app.use("/api/notifications", notificationsRoutes);
app.use("/api/placements", placementsRoutes);

const PORT = process.env.PORT || 5000;

const ensureNotificationSchema = async () => {
  try {
    await pool.query("ALTER TABLE notifications ADD COLUMN IF NOT EXISTS sender_role VARCHAR(50)");
    await pool.query("ALTER TABLE notifications ADD COLUMN IF NOT EXISTS sender_user INTEGER");
  } catch (err) {
    console.error("Failed to migrate notifications schema:", err.message || err);
  }
};

const initializeDatabase = async () => {
  try {
    const mockRes = {
      json: (payload) => payload,
      status: (code) => ({
        json: (payload) => ({ code, payload }),
      }),
    };

    await createTables({}, mockRes);
    await seedData({}, mockRes);
    await ensureNotificationSchema();
  } catch (error) {
    console.error("Database initialization failed:", error.message || error);
  }
};

const startServer = async () => {
  await initializeDatabase();
  await seedDemoUsers();
  app.listen(PORT, () => {
    console.log(`Server running on port ${PORT}`);
  });
};

startServer();