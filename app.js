const express = require("express");
const session = require("express-session");
const path = require("path");
const dotenv = require("dotenv");
const bcrypt = require("bcrypt");
const db = require("./config/db");

const authRoutes = require("./routes/auth");
const isAuth = require("./routes/authMiddleware");
const dashboardRoutes = require("./routes/dashboard");

dotenv.config();

const app = express();
const PORT = process.env.PORT || 3000;
const isProduction = process.env.NODE_ENV === "production" || Boolean(process.env.RENDER);
const isDbConfigured = Boolean(
  process.env.DB_HOST &&
  process.env.DB_HOST !== "your-db-host" &&
  process.env.DB_USER &&
  process.env.DB_USER !== "your-db-user" &&
  process.env.DB_PASS &&
  process.env.DB_PASS !== "your-db-password" &&
  process.env.DB_NAME &&
  process.env.DB_NAME !== "your-db-name"
);

// Middleware
app.set("trust proxy", 1);
app.use(express.json());
app.use(express.urlencoded({ extended: true }));
app.use(express.static(path.join(__dirname, "public")));

//set up ejs as the view engine
app.set("view engine", "ejs");
app.set("views", path.join(__dirname, "views"));

// Set up session 
app.use(
  session({
    secret: process.env.SESSION_SECRET || "inventory-secret",
    resave: false,
    saveUninitialized: false,
    cookie: {
      secure: isProduction,
      httpOnly: true,
      sameSite: "lax",
      maxAge: 24 * 60 * 60 * 1000,
    },
  })
);

// Route authentication
app.use("/", authRoutes);
app.use('/', dashboardRoutes);

// Route untuk dashboard (hanya bisa diakses jika sudah login)
app.get("/dashboard", isAuth, async (req, res) => {
  if (!isDbConfigured) {
    return res.status(503).send('Database belum terkonfigurasi pada Render. Isi variabel environment DB terlebih dahulu.');
  }

  try {
    const [products] = await db.query("SELECT COUNT(*) AS total FROM products");
    return res.send(`<h1>Selamat Datang di Dashboard, ${req.session.user.username}!</h1><p>Total produk: ${products[0].total}</p><a href="/logout">Logout</a>`);
  } catch (err) {
    console.error('DASHBOARD_ERROR', err);
    return res.status(500).send('Terjadi kesalahan saat memuat dashboard.');
  }
});

app.get("/health", async (req, res) => {
  try {
    if (!isDbConfigured) {
      return res.status(503).json({ status: "degraded", db: false, message: "Database environment belum terisi dengan benar." });
    }

    const [rows] = await db.query("SELECT 1 AS ok");
    return res.json({ status: "ok", db: rows[0].ok === 1 });
  } catch (err) {
    return res.status(500).json({ status: "error", message: err.message });
  }
});

app.get("/seed-admin", async (req, res) => {
  try {
    const result = await initAutoSeed();
    res.json({ success: true, message: "Admin account checked/created", result });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
});

// Landing page / home
app.get("/", (req, res) => {
    if (req.session && req.session.user) {
        return res.redirect("/dashboard");
    }
    return res.render("home");
});

app.get("/about", (req, res) => {
    res.render("about");
});

// fungsi seed untuk membuat user admin default jika belum ada
async function initAutoSeed() {
  try {
    if (!isDbConfigured) {
      console.warn("⚠️ Database environment belum siap. Melewati auto-seed.");
      return { created: false, skipped: true };
    }

    await db.query(`
      CREATE TABLE IF NOT EXISTS users (
        id INT AUTO_INCREMENT PRIMARY KEY,
        username VARCHAR(50) NOT NULL UNIQUE,
        password VARCHAR(255) NOT NULL
      )
    `);

    await db.query(`
      CREATE TABLE IF NOT EXISTS products (
        id INT AUTO_INCREMENT PRIMARY KEY,
        sku_code VARCHAR(20) NOT NULL UNIQUE,
        name VARCHAR(100) NOT NULL,
        category VARCHAR(50) NOT NULL,
        stock INT NOT NULL DEFAULT 0,
        price DECIMAL(10,2) NOT NULL,
        created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
      )
    `);

    const [rows] = await db.query('SELECT * FROM users WHERE username = ?', ['admin']);
    const password = process.env.DEFAULT_ADMIN_PASSWORD || 'password123';

    if (rows.length === 0) {
      const hashedPassword = await bcrypt.hash(password, 10);
      await db.query('INSERT INTO users (username, password) VALUES (?, ?)', ['admin', hashedPassword]);
      console.log('✅ Auto-seed: Akun Admin BERHASIL dibuat!');
    } else {
      console.log('ℹ️ Auto-seed: Akun Admin sudah siap.');
    }

    return { created: rows.length === 0 };
  } catch (err) {
    console.error('❌ Auto-seed gagal:', err);
    throw err;
  }
}


// Agar tetap bisa dijalankan di localhost dan Vercel
if (process.env.NODE_ENV !== 'production' && !process.env.VERCEL && !process.env.RENDER) {
  app.listen(PORT, () => {
    console.log(`Server berjalan di port ${PORT}`);
    initAutoSeed().catch((err) => console.error(err));
  });
} else {
  // Untuk Vercel/Render: start dengan listener yang normal
  if (!module.parent) {
    app.listen(PORT, () => {
      console.log(`Server is running on http://localhost:${PORT}`);
      initAutoSeed().catch((err) => console.error(err));
    });
  }
}

// WAJIB ADA untuk Vercel:
module.exports = app;