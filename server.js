require('dotenv').config();
const express = require('express');
const mysql = require('mysql2/promise');
const app = express();

const db = mysql.createPool({
  host: 'localhost',
  user: 'root',
  password: process.env.DB_PASSWORD,
  database: 'job_tracker'
});

app.use(express.static('public'));
app.use(express.urlencoded({ extended: false }));

app.post('/applications', async (req, res) => {
  const { company, role, status, applied_on } = req.body;
  try {
    await db.query(
      'INSERT INTO applications (company, role, status, applied_on) VALUES (?, ?, ?, ?)',
      [company, role, status, applied_on || null]
    );
    res.redirect('/');
  } catch (err) {
    console.error(err.message);
    res.status(500).send('Database error');
  }
});

app.get('/applications', async (req, res) => {
  try {
    const [rows] = await db.query('SELECT * FROM applications');
    res.json(rows);
  } catch (err) {
    console.error(err.message);
    res.status(500).send('Database error');
  }
});
app.post('/applications/:id/status', async (req, res) => {
  try {
    await db.query('UPDATE applications SET status = ? WHERE id = ?',
      [req.body.status, req.params.id]);
    res.redirect('/');
  } catch (err) {
    console.error(err.message);
    res.status(500).send('Database error');
  }
});

app.post('/applications/:id/delete', async (req, res) => {
  try {
    await db.query('DELETE FROM applications WHERE id = ?', [req.params.id]);
    res.redirect('/');
  } catch (err) {
    console.error(err.message);
    res.status(500).send('Database error');
  }
});
app.listen(3000, () => console.log('http://localhost:3000'));