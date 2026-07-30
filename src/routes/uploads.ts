import { Router } from "express";
import { getImage } from "../blobStore";

export const uploadsRouter = Router();

uploadsRouter.get("/:id", async (req, res) => {
  const image = await getImage(req.params.id);
  if (!image) return res.status(404).send("Not found");
  res.set("Content-Type", image.contentType);
  res.set("Cache-Control", "public, max-age=31536000, immutable");
  res.send(image.buffer);
});
