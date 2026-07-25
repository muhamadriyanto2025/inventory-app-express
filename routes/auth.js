const express = require('express');
const router = express.Router();
const db = require('../config/db');
const bcrypt = require('bcrypt');

// Route untuk menampilkan halaman login
router.get('/login', (req, res) => {
    res.render('login', { error: null });
});

// proses login
router.post('/login', async (req, res) => {
    const { username, password } = req.body;
    try {
        const [users] = await db.query("SELECT * FROM users WHERE username = ?", [username]);
        if (users.length === 0) {
            return res.render('login', { error: 'Username atau password salah' });
        }

        const user = users[0];
        const isMatch = await bcrypt.compare(password, user.password);

        if (!isMatch) {
            return res.render('login', { error: 'Username atau password salah' });
        }

        req.session.user = { id: user.id, username: user.username };
        req.session.save(() => {
            return res.redirect('/dashboard');
        });
    } catch (err) {
        console.error('LOGIN_ERROR', err);
        return res.render('login', { error: 'Terjadi kesalahan pada sistem. Coba cek koneksi database atau akun admin.' });
    }
});

// Route untuk logout
router.get('/logout', (req, res) => {
    req.session.destroy(err => {
        if(err) {
            console.error(err);
            return res.redirect('/dashboard');
        }
        res.redirect('/login');
    });
});

module.exports = router;