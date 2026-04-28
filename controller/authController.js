import express from "express";
import bcrypt from "bcrypt";

import {
  getUsers,
  getUserByUsername,
  createUser,
} from "../model/usersModel.js";

const router = express.Router();

// Redirect middleware for HTML (export for consistency, though server uses own)
function isAuthenticated(req, res, next) {
  if (req.session.user) return next();
  res.redirect("/login");
}

router.post("/signup", (req, res) => {
  const { username, password, role } = req.body;
  const users = getUsers();
  const assignedRole = role || (users.length === 0 ? "admin" : "user");

  const newUser = {
    username,
    password: bcrypt.hashSync(password, 10),
    role: assignedRole,
  };

  createUser(newUser);
  res.redirect("/login?success=registered");
});

router.post("/login", (req, res) => {
  const { username, password } = req.body;
  const user = getUserByUsername(username);

  if (user && bcrypt.compareSync(password, user.password)) {
    req.session.user = { username: user.username, role: user.role };
    res.redirect("/userDashboard");
  } else {
    res.redirect("/login?error=invalid");
  }
});

router.get("/api/current-user", isAuthenticated, (req, res) => {
  res.json(req.session.user);
});

router.get("/logout", (req, res) => {
  req.session.destroy();
  res.redirect("/login");
});

export default router;
export { isAuthenticated };
