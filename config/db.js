import mysql from "mysql2";

const db = mysql.createConnection({
  host: "localhost",
  user: "Okey",
  password: "mySQLPassword@123",
  database: "mysql2",
});

db.connect((err) => {
  if (err) {
    console.error("Database connection failed:", err);
    return;
  }
  console.log("Connected to MySQL!");
});

export default db;
