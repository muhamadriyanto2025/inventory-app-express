// seed js
const db = require("./config/db");
const bcrypt = require("bcrypt");

const seedUsers = [
  { username: "admin", password: "password123" },
  { username: "manager", password: "manager123" },
  { username: "staff", password: "staff123" },
  { username: "operator", password: "operator123" },
];

const seedProducts = [
  { sku_code: "SKU001", name: "Laptop Dell XPS", category: "Electronics", stock: 10, price: 15000000 },
  { sku_code: "SKU002", name: "Mouse Logitech", category: "Accessories", stock: 50, price: 250000 },
  { sku_code: "SKU003", name: "Keyboard Mechanical", category: "Accessories", stock: 30, price: 800000 },
  { sku_code: "SKU004", name: "Monitor LG 27\"", category: "Electronics", stock: 15, price: 3500000 },
  { sku_code: "SKU005", name: "Printer HP LaserJet", category: "Office Equipment", stock: 5, price: 2000000 },
  { sku_code: "SKU006", name: "USB Hub", category: "Accessories", stock: 100, price: 150000 },
  { sku_code: "SKU007", name: "Webcam HD", category: "Electronics", stock: 20, price: 500000 },
  { sku_code: "SKU008", name: "External SSD 1TB", category: "Storage", stock: 25, price: 1200000 },
];

async function seedDatabase() {
  try {
    console.log("🌱 Memulai seeding database...\n");

    // Seed Users
    console.log("👤 Seeding Users...");
    for (const user of seedUsers) {
      const hashedPassword = await bcrypt.hash(user.password, 10);
      const [existingUser] = await db.query(
        "SELECT * FROM users WHERE username = ?",
        [user.username]
      );

      if (existingUser.length === 0) {
        await db.query("INSERT INTO users (username, password) VALUES (?, ?)", [
          user.username,
          hashedPassword,
        ]);
        console.log(`   ✅ User '${user.username}' berhasil dibuat!`);
      } else {
        console.log(`   ℹ️ User '${user.username}' sudah ada di database.`);
      }
    }

    // Seed Products
    console.log("\n📦 Seeding Products...");
    for (const product of seedProducts) {
      const [existingProduct] = await db.query(
        "SELECT * FROM products WHERE sku_code = ?",
        [product.sku_code]
      );

      if (existingProduct.length === 0) {
        await db.query(
          "INSERT INTO products (sku_code, name, category, stock, price) VALUES (?, ?, ?, ?, ?)",
          [product.sku_code, product.name, product.category, product.stock, product.price]
        );
        console.log(`   ✅ Product '${product.name}' berhasil dibuat!`);
      } else {
        console.log(`   ℹ️ Product '${product.name}' sudah ada di database.`);
      }
    }

    console.log("\n✨ Seeding selesai!");
    console.log("\n📋 Daftar User:");
    seedUsers.forEach((user, index) => {
      console.log(`   ${index + 1}. ${user.username} / ${user.password}`);
    });
    console.log("\n📦 Daftar Product:");
    seedProducts.forEach((product, index) => {
      console.log(`   ${index + 1}. ${product.name} (${product.sku_code}) - Rp${product.price.toLocaleString('id-ID')} | Stock: ${product.stock}`);
    });

  } catch (err) {
    console.error("❌ Gagal seeding data:", err.message);
  } finally {
    process.exit();
  }
}

seedDatabase();