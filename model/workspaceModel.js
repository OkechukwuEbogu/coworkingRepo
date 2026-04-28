import fs from "fs";
import path from "path";
import { fileURLToPath } from "url";

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const DATA_PATH = path.join(__dirname, "data", "workspace.json");

export function getWorkspace() {
  if (!fs.existsSync(DATA_PATH)) return [];
  const data = fs.readFileSync(DATA_PATH, "utf8");
  try {
    return data ? JSON.parse(data) : [];
  } catch (err) {
    console.error("Error parsing workspace JSON:", err);
    return [];
  }
}

export function getWorkspaceByIdOrName(idOrName) {
  const workspace = getWorkspace();
  return workspace.find(
    (v) =>
      v.id == idOrName || v.name.toLowerCase().includes(idOrName.toLowerCase()),
  );
}

export function createWorkspace(newWorkspace) {
  const workspaces = getWorkspace();
  newWorkspace.id = Date.now();
  workspaces.push(newWorkspace);

  fs.writeFileSync(DATA_PATH, JSON.stringify(workspaces, null, 2));
  return newWorkspace;
}

export function deleteWorkspace(id) {
  let workspace = getWorkspace();
  workspace = workspace.filter((v) => v.id != id);
  fs.writeFileSync(DATA_PATH, JSON.stringify(workspace, null, 2));
}

export function updateWorkspace(id, updates) {
  let workspace = getWorkspace();
  const idx = workspace.findIndex((v) => v.id == id);
  if (idx !== -1) {
    workspace[idx] = { ...workspace[idx], ...updates };
    fs.writeFileSync(DATA_PATH, JSON.stringify(workspace, null, 2));
    return true;
  }
  return false;
}
