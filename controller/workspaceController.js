import express from "express";
import multer from "multer";
import {
  getWorkspace,
  getWorkspaceByIdOrName,
  createWorkspace,
  deleteWorkspace,
  updateWorkspace,
} from "../model/workspaceModel.js";

const router = express.Router();
const upload = multer({ dest: "uploads/" });

// JSON API middleware (keep for API routes)
function isAuthenticated(req, res, next) {
  if (req.session && req.session.user) return next();
  res.status(401).json({ message: "Unauthorized" });
}

function isAdmin(req, res, next) {
  if (req.session && req.session.user && req.session.user.role === "admin") {
    return next();
  }
  res.status(403).json({ message: "Access Denied: Admins Only" });
}

router.get("/api/workspaces", isAuthenticated, (req, res) => {
  const Workspace = getWorkspace();
  res.json(Workspace);
});
//this was not implemented
router.get("/api/workspaces/:idOrName", isAuthenticated, (req, res) => {
  const param = decodeURIComponent(req.params.idOrName);
  const result = getWorkspaceByIdOrName(param);
  res.json(result || { message: "Workspace not found" });
});

router.post(
  "/addWorkspace",
  isAuthenticated,
  isAdmin,
  upload.single("image"),
  (req, res) => {
    let amenities = req.body.amenities || [];

    // fix checkbox issue
    if (!Array.isArray(amenities)) {
      amenities = [amenities];
    }

    const newWorkspace = {
      ...req.body,
      amenities,
      image: req.file ? `/uploads/${req.file.filename}` : null,
    };

    createWorkspace(newWorkspace);

    res.json({ success: true });
  },
);

router.delete("/api/workspaces/:id", isAuthenticated, isAdmin, (req, res) => {
  deleteWorkspace(req.params.id);
  res.json({ success: true });
});

router.put("/api/workspaces/:id", isAuthenticated, isAdmin, (req, res) => {
  const success = updateWorkspace(req.params.id, req.body);
  res.json({ success });
});

export default router;
export { isAuthenticated, isAdmin };
