const pool = require("../config/db");
const bcrypt = require("bcryptjs");
const jwt = require("jsonwebtoken");

const seedDemoUsers = async () => {
  try {
    await pool.query(`
      CREATE TABLE IF NOT EXISTS users (
        id SERIAL PRIMARY KEY,
        full_name VARCHAR(255) NOT NULL,
        email VARCHAR(255) UNIQUE NOT NULL,
        password VARCHAR(255) NOT NULL,
        role VARCHAR(50) NOT NULL,
        created_at TIMESTAMP DEFAULT NOW()
      )
    `);

    const demoUsers = [
      { full_name: "Admin User", email: "admin@gmail.com", password: "admin123", role: "admin" },
      { full_name: "Teacher User", email: "teacher@gmail.com", password: "teacher123", role: "teacher" },
      { full_name: "Student User", email: "student@gmail.com", password: "student123", role: "student" },
      { full_name: "Parent User", email: "parent@gmail.com", password: "parent123", role: "parent" },
    ];

    for (const user of demoUsers) {
      const existing = await pool.query("SELECT id, password FROM users WHERE LOWER(email) = LOWER($1)", [user.email]);

      if (existing.rows.length === 0) {
        const hashedPassword = await bcrypt.hash(user.password, 10);
        await pool.query(
          "INSERT INTO users(full_name, email, password, role) VALUES($1, $2, $3, $4)",
          [user.full_name, user.email, hashedPassword, user.role]
        );
        continue;
      }

      const currentUser = existing.rows[0];
      const isCurrentPasswordValid = currentUser.password
        ? await bcrypt.compare(user.password, currentUser.password)
        : false;

      if (!isCurrentPasswordValid) {
        const hashedPassword = await bcrypt.hash(user.password, 10);
        await pool.query(
          "UPDATE users SET full_name = $1, password = $2, role = $3 WHERE id = $4",
          [user.full_name, hashedPassword, user.role, currentUser.id]
        );
      }
    }
  } catch (err) {
    console.error("Demo user seeding failed:", err.message || err);
  }
};

const login = async (req, res) => {
  try {
    await seedDemoUsers();

    const { email, password } = req.body;

    const result = await pool.query(
      "SELECT * FROM users WHERE LOWER(email)=LOWER($1)",
      [email]
    );

    if (result.rows.length === 0) {
      return res.status(400).json({
        message: "Invalid email or password",
      });
    }

    const user = result.rows[0];
    const isMatch = await bcrypt.compare(password, user.password);

    if (!isMatch) {
      return res.status(400).json({
        message: "Invalid email or password",
      });
    }

    const role = String(user.role || "").toLowerCase();
    const token = jwt.sign(
      {
        id: user.id,
        role,
      },
      process.env.JWT_SECRET || "school-secret",
      {
        expiresIn: "1d",
      }
    );

    res.json({
      success: true,
      token,
      user: {
        id: user.id,
        full_name: user.full_name,
        email: user.email,
        role,
      },
    });
  } catch (err) {
    console.error(err);

    res.status(500).json({
      message: "Server Error",
    });
  }
};

module.exports = {
  login,
  seedDemoUsers,
};