import { Router } from "express";
import multer from "multer";
import path from "path";
import fs from "fs";
import { randomUUID } from "crypto";
import * as models from "../models";

const uploadsDir = path.join(__dirname, "..", "..", "uploads");
if (!fs.existsSync(uploadsDir)) fs.mkdirSync(uploadsDir, { recursive: true });

const storage = multer.diskStorage({
  destination: (_req, _file, cb) => cb(null, uploadsDir),
  filename: (_req, file, cb) => {
    const ext = path.extname(file.originalname) || ".png";
    cb(null, `${randomUUID()}${ext}`);
  },
});

const upload = multer({
  storage,
  limits: { fileSize: 10 * 1024 * 1024 },
  fileFilter: (_req, file, cb) => {
    if (!file.mimetype.startsWith("image/")) {
      return cb(new Error("Only image uploads are allowed"));
    }
    cb(null, true);
  },
});

export const stepsRouter = Router();

stepsRouter.get("/:id", (req, res) => {
  const step = models.getStep(req.params.id);
  if (!step) return res.status(404).json({ error: "not found" });
  res.json(step);
});

stepsRouter.patch("/:id", (req, res) => {
  const { title, instructions, annotations } = req.body ?? {};
  const updated = models.updateStep(req.params.id, { title, instructions, annotations });
  if (!updated) return res.status(404).json({ error: "not found" });
  res.json(updated);
});

stepsRouter.delete("/:id", (req, res) => {
  const existing = models.getStep(req.params.id);
  const ok = models.deleteStep(req.params.id);
  if (!ok) return res.status(404).json({ error: "not found" });
  if (existing?.image_path) {
    const filePath = path.join(uploadsDir, path.basename(existing.image_path));
    fs.promises.unlink(filePath).catch(() => {});
  }
  res.status(204).end();
});

stepsRouter.post("/:id/image", upload.single("image"), (req, res) => {
  const existing = models.getStep(req.params.id);
  if (!existing) return res.status(404).json({ error: "not found" });
  if (!req.file) return res.status(400).json({ error: "image file is required" });

  if (existing.image_path) {
    const oldPath = path.join(uploadsDir, path.basename(existing.image_path));
    fs.promises.unlink(oldPath).catch(() => {});
  }

  const imagePath = `/uploads/${req.file.filename}`;
  const updated = models.updateStep(req.params.id, { image_path: imagePath, annotations: [] });
  res.json(updated);
});

stepsRouter.delete("/:id/image", (req, res) => {
  const existing = models.getStep(req.params.id);
  if (!existing) return res.status(404).json({ error: "not found" });
  if (existing.image_path) {
    const filePath = path.join(uploadsDir, path.basename(existing.image_path));
    fs.promises.unlink(filePath).catch(() => {});
  }
  const updated = models.updateStep(req.params.id, { image_path: null, annotations: [] });
  res.json(updated);
});
