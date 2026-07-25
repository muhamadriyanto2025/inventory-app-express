const express = require("express");
const session = require("express-session");
const path = require("path");
const dotenv = require("dotenv");
const pool = require("./config/db");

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

// Start the server
app.listen(PORT, () => {
  console.log(`Server is running on http://localhost:${PORT}`);
});