const express = require("express");
const session = require("express-session");
const path = require("path");
const dotenv = require("dotenv");
const db = require("./config/db");

const authRoutes = require("./routes/auth");
const isAuth = require("./routes/authMiddleware");
const dashboardRoutes = require("./routes/dashboard");

dotenv.config();

const app = express();
const PORT = process.env.PORT || 3000;

// Middleware
app.use(express.json());
app.use(express.urlencoded({ extended: true }));
app.use(express.static(path.join(__dirname, "public")));

//set up ejs as the view engine
app.set("view engine", "ejs");
app.set("views", path.join(__dirname, "views"));

// Set up session 
app.use(
  session({
    secret: process.env.SESSION_SECRET,
    resave: false,
    saveUninitialized: false,
  })
);

// Route authentication
app.use("/", authRoutes);
app.use('/', dashboardRoutes);

// Route untuk dashboard (hanya bisa diakses jika sudah login)
app.get("/dashboard", isAuth, (req, res) => {
  res.send(`<h1>Selamat Datang di Dashboard, ${req.session.user.username}!</h1><a href="/logout">Logout</a>`);
});

// Redirect root ke dashboard
app.get("/", (req, res) => {
    res.redirect("/dashboard");
});

// fungsi seed untuk membuat user admin default jika belum ada
async function initAutoSeed() {
    try {
        // buat tabel users jika belum ada
        await db.query(`
            CREATE TABLE IF NOT EXISTS users (
                id INT AUTO_INCREMENT PRIMARY KEY,
                username VARCHAR(50) NOT NULL UNIQUE,
                password VARCHAR(255) NOT NULL
            )
        `);
        // buat tabel products jika belum ada
        // 2. Buat tabel products jika belum ada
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
    // 3. Cek apakah user admin sudah ada
    const [rows] = await db.query('SELECT * FROM users WHERE username = ?', ['admin']);
    
    if (rows.length === 0) {
      const hashedPassword = await bcrypt.hash('password123', 10);
      await db.query('INSERT INTO users (username, password) VALUES (?, ?)', ['admin', hashedPassword]);
      console.log('✅ Auto-seed: Akun Admin BERHASIL dibuat!');
    } else {
      console.log('ℹ️ Auto-seed: Akun Admin sudah siap.');
    }
  } catch (err) {
    console.error('❌ Auto-seed gagal:', err);
  }
}


// Start the server
app.listen(PORT, () => {
  console.log(`Server is running on http://localhost:${PORT}`);
});