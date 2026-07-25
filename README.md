# Inventory App Express

Aplikasi inventory sederhana berbasis Node.js, Express, MySQL, dan EJS untuk mengelola data produk, stok, dan dashboard admin.

## Fitur
- Login admin
- Dashboard produk
- Tambah produk
- Update stok masuk/keluar
- Hapus produk
- Pencarian produk
- Landing page yang lebih rapi untuk portfolio

## Teknologi
- Node.js
- Express.js
- MySQL
- EJS
- Bootstrap 5
- bcrypt

## Cara Menjalankan Locally

1. Install dependency:
```bash
npm install
```

2. Buat file `.env`:
```env
PORT=3000
SESSION_SECRET=inventory-secret
DB_HOST=localhost
DB_PORT=3306
DB_USER=root
DB_PASS=root
DB_NAME=db_inventory
```

3. Jalankan aplikasi:
```bash
node app.js
```

4. Buka browser:
- Home: http://localhost:3000/
- Login: http://localhost:3000/login

## Default Login
- Username: `admin`
- Password: `password123`

## Deploy ke Render
- Push project ke GitHub
- Buat service baru di Render
- Set environment variables sesuai database Render
- Deploy ulang

## Catatan
Aplikasi ini cocok untuk portfolio karena menunjukkan kemampuan:
- backend Node.js/Express
- autentikasi session
- CRUD database
- deployment ke cloud
