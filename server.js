require('dotenv').config();
const express = require('express');
const mysql = require('mysql2/promise');
const bcrypt = require('bcryptjs');
const session = require('express-session');
const app = express();

const db = mysql.createPool({
  host: 'localhost',
  user: 'root',
  password: process.env.DB_PASSWORD,
  
  database: 'job_tracker',
  dateStrings: true
});

app.use(express.static('public'));
app.use(express.urlencoded({ extended: false }));
app.use(session({
  secret: process.env.SESSION_SECRET,
  resave: false,
  saveUninitialized: false
}));

function requireLogin(req, res, next) {
  if (!req.session.userId) return res.status(401).send('Please log in');
  next();
}

app.post('/register', async (req, res) => {
  const { email, password } = req.body;
  try {
    const hash = await bcrypt.hash(password, 10);
    const [result] = await db.query(
      'INSERT INTO users (email, password_hash) VALUES (?, ?)', [email, hash]);
    req.session.userId = result.insertId;
    res.redirect('/');
  } catch (err) {
    console.error(err.message);
    res.status(400).send('Could not sign up. That email may already be used. <a href="/register.html">Back</a>');
  }
});

app.post('/login', async (req, res) => {
  const { email, password } = req.body;
  try {
    const [rows] = await db.query('SELECT * FROM users WHERE email = ?', [email]);
    if (rows.length && await bcrypt.compare(password, rows[0].password_hash)) {
      req.session.userId = rows[0].id;
      return res.redirect('/');
    }
    res.status(401).send('Wrong email or password. <a href="/login.html">Back</a>');
  } catch (err) {
    console.error(err.message);
    res.status(500).send('Database error');
  }
});

app.get('/logout', (req, res) => {
  req.session.destroy(() => res.redirect('/login.html'));
});

app.post('/applications', requireLogin, async (req, res) => {
  const { company, role, status, applied_on, follow_up } = req.body;
  try {
    await db.query(
      'INSERT INTO applications (company, role, status, applied_on, follow_up, user_id) VALUES (?, ?, ?, ?, ?, ?)',
      [company, role, status, applied_on || null, follow_up || null, req.session.userId]
    );
    res.redirect('/');
  } catch (err) {
    console.error(err.message);
    res.status(500).send('Database error');
  }
});

app.post('/applications', requireLogin, async (req, res) => {
  const { company, role, status, applied_on } = req.body;
  try {
    await db.query(
      'INSERT INTO applications (company, role, status, applied_on, user_id) VALUES (?, ?, ?, ?, ?)',
      [company, role, status, applied_on || null, req.session.userId]
    );
    res.redirect('/');
  } catch (err) {
    console.error(err.message);
    res.status(500).send('Database error');
  }
});

app.post('/applications/:id/status', requireLogin, async (req, res) => {
  try {
    await db.query('UPDATE applications SET status = ? WHERE id = ? AND user_id = ?',
      [req.body.status, req.params.id, req.session.userId]);
    res.redirect('/');
  } catch (err) {
    console.error(err.message);
    res.status(500).send('Database error');
  }
});

app.post('/applications/:id/delete', requireLogin, async (req, res) => {
  try {
    await db.query('DELETE FROM applications WHERE id = ? AND user_id = ?',
      [req.params.id, req.session.userId]);
    res.redirect('/');
  } catch (err) {
    console.error(err.message);
    res.status(500).send('Database error');
  }
});

app.listen(3000, () => console.log('http://localhost:3000'));