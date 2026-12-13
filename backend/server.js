require('dotenv').config({
  path: require('path').join(__dirname, '.env')
});
console.log("My student task manager");
const express = require('express');
const cors = require('cors');
const { Pool } = require('pg');

const app = express();

app.use(cors());
app.use(express.json());

// PostgreSQL connection
const pool = new Pool({
  user: process.env.DB_USER,
  host: process.env.DB_HOST,
  database: process.env.DB_NAME,
  password: process.env.DB_PASSWORD,
  port: process.env.DB_PORT,
});

// Test database connection
pool.connect()
    .then(client => {
        console.log('PostgreSQL connected successfully!');
        client.release();
    })
    .catch(err => {
        console.log('Database connection error:', err.message);
    });

app.get('/', (req, res) => {
    res.send('Student Task Manager Backend is running!');
});
// GET - Display all tasks
app.get('/tasks', async (req, res) => {
    try {
        const result = await pool.query(
            'SELECT * FROM tasks ORDER BY id'
        );
        res.json(result.rows);
    } catch (err) {
        res.status(500).json({ error: err.message });
    }
});

// POST - Add a new task
app.post('/tasks', async (req, res) => {
    try {
        const { title } = req.body;

        if (!title || !title.trim()) {
            return res.status(400).json({
                error: 'Task title is required'
            });
        }

        const result = await pool.query(
            'INSERT INTO tasks (title) VALUES ($1) RETURNING *',
            [title.trim()]
        );

        res.status(201).json(result.rows[0]);
    } catch (err) {
        res.status(500).json({ error: err.message });
    }
});

// PUT - Update a task
app.put('/tasks/:id', async (req, res) => {
    try {
        const { title, completed } = req.body;

        const result = await pool.query(
            `UPDATE tasks
             SET title = COALESCE($1, title),
                 completed = COALESCE($2, completed)
             WHERE id = $3
             RETURNING *`,
            [title, completed, req.params.id]
        );

        if (result.rows.length === 0) {
            return res.status(404).json({
                error: 'Task not found'
            });
        }

        res.json(result.rows[0]);
    } catch (err) {
        res.status(500).json({ error: err.message });
    }
});

// DELETE - Delete a task
app.delete('/tasks/:id', async (req, res) => {
    try {
        const result = await pool.query(
            'DELETE FROM tasks WHERE id = $1 RETURNING *',
            [req.params.id]
        );

        if (result.rows.length === 0) {
            return res.status(404).json({
                error: 'Task not found'
            });
        }

        res.json({ message: 'Task deleted successfully' });
    } catch (err) {
        res.status(500).json({ error: err.message });
    }
});

const PORT = 5000;
app.get('/test', (req, res) => {
  res.send('Test route is working!');
});

app.listen(PORT, () => {
    console.log(`Server running on port ${PORT}`);
});