import { Router } from "express";
import multer from "multer";
import { randomUUID } from "crypto";
import * as models from "../models";
import { putImage, deleteImage } from "../blobStore";

const upload = multer({
  storage: multer.memoryStorage(),
  limits: { fileSize: 10 * 1024 * 1024 },
  fileFilter: (_req, file, cb) => {
    if (!file.mimetype.startsWith("image/")) {
      return cb(new Error("Only image uploads are allowed"));
    }
    cb(null, true);
  },
});

function imageIdFromPath(imagePath: string | null): string | null {
  if (!imagePath) return null;
  const match = imagePath.match(/\/api\/uploads\/([^/]+)$/);
  return match ? match[1] : null;
}

export const stepsRouter = Router();

stepsRouter.get("/:id", async (req, res) => {
  const step = await models.getStep(req.params.id);
  if (!step) return res.status(404).json({ error: "not found" });
  res.json(step);
});

stepsRouter.patch("/:id", async (req, res) => {
  const { title, instructions, annotations } = req.body ?? {};
  const updated = await models.updateStep(req.params.id, { title, instructions, annotations });
  if (!updated) return res.status(404).json({ error: "not found" });
  res.json(updated);
});

stepsRouter.delete("/:id", async (req, res) => {
  const existing = await models.getStep(req.params.id);
  const ok = await models.deleteStep(req.params.id);
  if (!ok) return res.status(404).json({ error: "not found" });
  const oldImageId = imageIdFromPath(existing?.image_path ?? null);
  if (oldImageId) await deleteImage(oldImageId).catch(() => {});
  res.status(204).end();
});

stepsRouter.post("/:id/image", upload.single("image"), async (req, res) => {
  const existing = await models.getStep(req.params.id);
  if (!existing) return res.status(404).json({ error: "not found" });
  if (!req.file) return res.status(400).json({ error: "image file is required" });

  const oldImageId = imageIdFromPath(existing.image_path);
  const newImageId = randomUUID();
  await putImage(newImageId, req.file.buffer, req.file.mimetype);
  if (oldImageId) await deleteImage(oldImageId).catch(() => {});

  const updated = await models.updateStep(req.params.id, {
    image_path: `/api/uploads/${newImageId}`,
    annotations: [],
  });
  res.json(updated);
});

stepsRouter.delete("/:id/image", async (req, res) => {
  const existing = await models.getStep(req.params.id);
  if (!existing) return res.status(404).json({ error: "not found" });
  const oldImageId = imageIdFromPath(existing.image_path);
  if (oldImageId) await deleteImage(oldImageId).catch(() => {});
  const updated = await models.updateStep(req.params.id, { image_path: null, annotations: [] });
  res.json(updated);
});
