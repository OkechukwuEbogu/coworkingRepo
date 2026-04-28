import express from "express";
import cors from "cors";
import session from "express-session";
import path from "path";
import { fileURLToPath } from "url";
import authRouter from "./controller/authController.js";
import WorkspaceRouter from "./controller/workspaceController.js";
import db from "./config/db.js";
const app = express();
const PORT = 3000;

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

// Centralized HTML middleware (redirect on fail)
function isAuthenticated(req, res, next) {
  if (req.session.user) return next();
  res.redirect("/login");
}

function isAdmin(req, res, next) {
  if (req.session.user && req.session.user.role === "admin") {
    return next();
  }
  res.redirect("/userDashboard");
}

app.use(express.urlencoded({ extended: true }));
app.use(express.json());
app.use(express.static("view"));

// (for images)
app.use("/uploads", express.static("uploads"));

app.use(
  session({
    secret: "secret-key-123",
    resave: false,
    saveUninitialized: false,
    cookie: {
      maxAge: 1000 * 60 * 60 * 24, // 24 hours
    },
  }),
);

// --- Public Routes ---
app.get("/", (req, res) => {
  res.sendFile(path.join(__dirname, "view/home.html"));
});

app.get("/login", (req, res) => {
  res.sendFile(path.join(__dirname, "view/login.html"));
});

app.get("/signup", (req, res) => {
  res.sendFile(path.join(__dirname, "view/signup.html"));
});

// --- Protected Page Routes ---
app.get("/home", isAuthenticated, (req, res) => {
  res.sendFile(path.join(__dirname, "view/home.html"));
});

app.get("/userDashboard", isAuthenticated, (req, res) => {
  res.sendFile(path.join(__dirname, "view/userDashboard.html"));
});

app.get("/addWorkspace", isAuthenticated, isAdmin, (req, res) => {
  res.sendFile(path.join(__dirname, "view/addWorkspace.html"));
});

app.get("/searchWorkspace", isAuthenticated, (req, res) => {
  res.sendFile(path.join(__dirname, "view/searchWorkspace.html"));
});

app.get("/workspaces", isAuthenticated, (req, res) => {
  res.sendFile(path.join(__dirname, "view/viewAllWorkspaces.html"));
});

// Mount API routers (preserving original paths)
app.use(authRouter);
app.use(WorkspaceRouter);

app.post("/users", (req, res) => {
  const { username, password, role } = req.body;

  const sql = "INSERT INTO users (username, password, role) VALUES (?, ?, ? )";

  db.query(sql, [username, password, role], (err, result) => {
    if (err) {
      console.error(err);
      return res.status(500).send("Error inserting data");
    }

    res.send("User added!");
  });
});

// app.post("/users", (req, res) => {
//   const { name, email } = req.body;

//   const sql = "INSERT INTO users (name, email) VALUES (?, ?)";

//   db.query(sql, [name, email], (err, result) => {
//     if (err) {
//       console.error(err);
//       return res.status(500).send("Error inserting data");
//     }

//     res.send("User added!");
//   });
// });

app.listen(PORT, () =>
  console.log(`Server running on http://localhost:${PORT}`),
);
