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
  const newUser = req.body;

  if (!newUser.id || !newUser.name) {
    return res.status(400).json({ message: "User must have id and name" });
  }

  const exists = db.users.find((u) => u.id == newUser.id);
  if (exists) {
    return res.status(409).json({ message: "User with this ID already exists" });
  }

  db.users.push(newUser);
  writeDB(db);

  res.status(201).json({ message: "User created successfully", user: newUser });
});


router.get("/", (req, res) => {
  const db = readDB();
  res.status(200).json(db.users);
});


router.get("/:userId", (req, res) => {
  const db = readDB();
  const user = db.users.find((u) => u.id == req.params.userId);

  if (!user) {
    return res.status(404).json({ message: "User not found" });
  }

  res.status(200).json(user);
});


router.put("/update/:userId", (req, res) => {
  const db = readDB();
  const index = db.users.findIndex((u) => u.id == req.params.userId);

  if (index === -1) {
    return res.status(404).json({ message: "User not found" });
  }

  db.users[index] = { ...db.users[index], ...req.body };
  writeDB(db);

  res.status(200).json({ message: "User updated successfully", user: db.users[index] });
});


router.delete("/delete/:userId", (req, res) => {
  const db = readDB();
  const index = db.users.findIndex((u) => u.id == req.params.userId);

  if (index === -1) {
    return res.status(404).json({ message: "User not found" });
  }

  const deletedUser = db.users.splice(index, 1);
  writeDB(db);

  res.status(200).json({ message: "User deleted successfully", user: deletedUser[0] });
});

module.exports = router;
