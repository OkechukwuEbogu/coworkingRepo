import fs from "fs";
import path from "path";
import { fileURLToPath } from "url";

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const DATA_PATH = path.join(__dirname, "data", "users.json");

export function getUsers() {
  if (!fs.existsSync(DATA_PATH)) return [];
  const data = fs.readFileSync(DATA_PATH, "utf8");
  try {
    return data ? JSON.parse(data) : [];
  } catch (err) {
    console.error("Error parsing users JSON:", err);
    return [];
  }
}

export function getUserByUsername(username) {
  const users = getUsers();
  return users.find((u) => u.username === username);
}

export function createUser(user) {
  const users = getUsers();
  users.push(user);
  fs.writeFileSync(DATA_PATH, JSON.stringify(users, null, 2));
}
