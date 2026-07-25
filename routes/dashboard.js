const express = require('express');
const router = express.Router();
const bcrypt = require('bcrypt');
const db = require('../config/db');
const isAuth = require('./authMiddleware');

// Route untuk menampilkan halaman dashboard & daftar barang read 
router.get('/dashboard', isAuth, async (req, res) => {
    try {
        const search = (req.query.search || '').trim();
        let query = "SELECT * FROM products ORDER BY id DESC";
        let queryParams = [];

        if (search !== '') {
            query = 'SELECT * FROM products WHERE LOWER(name) LIKE LOWER(?) OR LOWER(sku_code) LIKE LOWER(?) ORDER BY id DESC';
            queryParams.push(`%${search}%`, `%${search}%`);
        }

        const [products] = await db.query(query, queryParams);

        res.render('dashboard', { 
            user: req.session.user,
            products, search 
        });
    }catch (err) {
        console.error(err);
        res.status(500).send('Terjadi kesalahan pada sistem');
    }
});

// Route untuk menampilkan halaman tambah barang
// 2. TAMBAH BARANG BARU (CREATE)
router.post('/products/add', isAuth, async (req, res) => {
  const { sku_code, name, category, stock, price } = req.body;
  try {
    await db.query(
      'INSERT INTO products (sku_code, name, category, stock, price) VALUES (?, ?, ?, ?, ?)',
      [sku_code, name, category, stock, price]
    );
    res.redirect('/dashboard');
  } catch (err) {
    console.error(err);
    res.status(500).send('Gagal menambah barang (mungkin Kode SKU sudah ada).');
  }
});

// 3. UPDATE STOK BARANG (BARANG MASUK / KELUAR)
router.post('/products/update-stock/:id', isAuth, async (req, res) => {
  const { id } = req.params;
  const { action, amount } = req.body; // action: 'add' atau 'subtract'
  const qty = parseInt(amount, 10);

  try {
    if (action === 'add') {
      await db.query('UPDATE products SET stock = stock + ? WHERE id = ?', [qty, id]);
    } else if (action === 'subtract') {
      await db.query('UPDATE products SET stock = GREATEST(0, stock - ?) WHERE id = ?', [qty, id]);
    }
    res.redirect('/dashboard');
  } catch (err) {
    console.error(err);
    res.status(500).send('Gagal mengupdate stok.');
  }
});

// 4. HAPUS BARANG (DELETE)
router.post('/products/delete/:id', isAuth, async (req, res) => {
  const { id } = req.params;
  try {
    await db.query('DELETE FROM products WHERE id = ?', [id]);
    res.redirect('/dashboard');
  } catch (err) {
    console.error(err);
    res.status(500).send('Gagal menghapus barang.');
  }
});

module.exports = router;