const express = require('express');
const sqlite3 = require('sqlite3').verbose();
const path = require('path');
const { open } = require('sqlite');
const { v4: uuidv4 } = require('uuid');
const bcrypt = require('bcrypt');
const cors = require('cors');


const dbPath = path.join(__dirname, 'todo.db');

const app = express();
const port = 5000;
app.use(express.json());
app.use(cors());

let db = null;

const initializeDbAndServer = async () => {
  try {
    db = await open({
      filename: dbPath,
      driver: sqlite3.Database,
    });

    // Ensure `users` table exists
    await db.run(`CREATE TABLE IF NOT EXISTS users (
      id TEXT PRIMARY KEY,
      username TEXT UNIQUE,
      password TEXT
    );`);

    // Ensure `todo` table exists (optional — keeps DB consistent)
    await db.run(`CREATE TABLE IF NOT EXISTS todo (
      id TEXT PRIMARY KEY,
      name TEXT,
      task TEXT
    );`);

    app.listen(port, () => {
      console.log(`server running at http://localhost:${port}/`);
    });
  } catch (e) {
    console.error(`DB Error: ${e.message}`);
    process.exit(1);
  }
};

initializeDbAndServer();

// API to get all todos
app.get('/todos/', async (req, res) => {
  try {
    const getTodosQuery = `SELECT * FROM todo;`;
    const todosArray = await db.all(getTodosQuery);
    res.json(todosArray);
  } catch (err) {
    console.error(err);
    res.status(500).send('Server error');
  }
});

// API to add a new todo
app.post('/todos/', async (req, res) => {
  try {
    const id = uuidv4();
    const { name, task } = req.body;
    await db.run(`INSERT INTO todo (id, name, task) VALUES (?, ?, ?)`, id, name, task);
    res.send('Todo Successfully Added');
  } catch (err) {
    console.error(err);
    res.status(500).send('Server error');
  }
});

app.put('/todos/:id/', async (req, res) => {
  try {
    const { id } = req.params;
    const { name, task } = req.body;
    await db.run(`UPDATE todo SET name = ?, task = ? WHERE id = ?`, name, task, id);
    res.send('Todo Updated');
  } catch (err) {
    console.error(err);
    res.status(500).send('Server error');
  }
});

app.delete('/todos/:id/', async (req, res) => {
  try {
    const { id } = req.params;
    await db.run(`DELETE FROM todo WHERE id = ?`, id);
    res.send('Todo Deleted');
  } catch (err) {
    console.error(err);
    res.status(500).send('Server error');
  }
});

app.post('/login/', async (request, response) => {
  try {
    const { username, password } = request.body;
    const dbUser = await db.get(`SELECT * FROM users WHERE username = ?`, username);

    if (dbUser === undefined) {
      response.status(400).send('Invalid user');
      return;
    }

    const isPasswordMatched = await bcrypt.compare(password, dbUser.password);
    if (isPasswordMatched === true) {
      response.send('Login success!');
    } else {
      response.status(400).send('Invalid password');
    }
  } catch (err) {
    console.error(err);
    response.status(500).send('Server error');
  }
});

app.post('/register/', async (request, response) => {
  try {
    const id = uuidv4();
    const { username, password } = request.body;

    if (!username || !password) {
      response.status(400).send('Username and password are required');
      return;
    }

    if (password.length < 6) {
      response.status(400).send('Password is too short');
      return;
    }

    const dbUser = await db.get(`SELECT * FROM users WHERE username = ?`, username);
    if (dbUser !== undefined) {
      response.status(400).send('User already exists');
      return;
    }

    const hashedPassword = await bcrypt.hash(password, 10);
    await db.run(`INSERT INTO users (id, username, password) VALUES (?, ?, ?)`, id, username, hashedPassword);
    response.send('User created successfully');
  } catch (err) {
    console.error(err);
    response.status(500).send('Server error');
  }
});

app.get('/users/', async (req, res) => {
    try{
        const getUsersQuery = `SELECT id, username FROM users;`;
        const usersArray = await db.all(getUsersQuery);
        res.json(usersArray);
    }
    catch(err){
        console.error(err);
        res.status(500).send('Server error');
    }
})

module.exports = app;