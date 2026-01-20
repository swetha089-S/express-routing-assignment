const express = require("express");
const fs = require("fs");
const path = require("path");

const router = express.Router();
const dbPath = path.join(__dirname, "..", "db.json");


function readDB() {
  const data = fs.readFileSync(dbPath, "utf-8");
  return JSON.parse(data);
}

function writeDB(data) {
  fs.writeFileSync(dbPath, JSON.stringify(data, null, 2));
}


router.post("/add", (req, res) => {
  const db = readDB();
  const newTodo = req.body;

  if (!newTodo.id || !newTodo.title) {
    return res.status(400).json({ message: "Todo must have id and title" });
  }

  const exists = db.todos.find((t) => t.id == newTodo.id);
  if (exists) {
    return res.status(409).json({ message: "Todo with this ID already exists" });
  }

  db.todos.push(newTodo);
  writeDB(db);

  res.status(201).json({ message: "Todo created successfully", todo: newTodo });
});


router.get("/", (req, res) => {
  const db = readDB();
  res.status(200).json(db.todos);
});


router.get("/:todoId", (req, res) => {
  const db = readDB();
  const todo = db.todos.find((t) => t.id == req.params.todoId);

  if (!todo) {
    return res.status(404).json({ message: "Todo not found" });
  }

  res.status(200).json(todo);
});


router.put("/update/:todoId", (req, res) => {
  const db = readDB();
  const index = db.todos.findIndex((t) => t.id == req.params.todoId);

  if (index === -1) {
    return res.status(404).json({ message: "Todo not found" });
  }

  db.todos[index] = { ...db.todos[index], ...req.body };
  writeDB(db);

  res.status(200).json({ message: "Todo updated successfully", todo: db.todos[index] });
});


router.delete("/delete/:todoId", (req, res) => {
  const db = readDB();
  const index = db.todos.findIndex((t) => t.id == req.params.todoId);

  if (index === -1) {
    return res.status(404).json({ message: "Todo not found" });
  }

  const deletedTodo = db.todos.splice(index, 1);
  writeDB(db);

  res.status(200).json({ message: "Todo deleted successfully", todo: deletedTodo[0] });
});

module.exports = router;
