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

app.get('/', (req, res) => res.send('Job tracker is running'));

app.get('/applications', async (req, res) => {
  try {
    const [rows] = await db.query('SELECT * FROM applications');
    res.json(rows);
  } catch (err) {
    console.error(err.message);
    res.status(500).send('Database error');
  }
});

app.listen(3000, () => console.log('http://localhost:3000'));