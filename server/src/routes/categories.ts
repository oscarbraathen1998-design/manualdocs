import { Router } from "express";
import * as models from "../models";

export const categoriesRouter = Router();

categoriesRouter.get("/", (_req, res) => {
  res.json(models.listCategories());
});

categoriesRouter.post("/", (req, res) => {
  const { name, description } = req.body ?? {};
  if (!name || typeof name !== "string") {
    return res.status(400).json({ error: "name is required" });
  }
  res.status(201).json(models.createCategory(name, description ?? ""));
});

categoriesRouter.patch("/:id", (req, res) => {
  const { name, description } = req.body ?? {};
  const updated = models.updateCategory(req.params.id, { name, description });
  if (!updated) return res.status(404).json({ error: "not found" });
  res.json(updated);
});

categoriesRouter.delete("/:id", (req, res) => {
  const ok = models.deleteCategory(req.params.id);
  if (!ok) return res.status(404).json({ error: "not found" });
  res.status(204).end();
});

categoriesRouter.post("/reorder", (req, res) => {
  const { orderedIds } = req.body ?? {};
  if (!Array.isArray(orderedIds)) return res.status(400).json({ error: "orderedIds must be an array" });
  models.reorderCategories(orderedIds);
  res.status(204).end();
});

categoriesRouter.get("/:categoryId/processes", (req, res) => {
  res.json(models.listProcesses(req.params.categoryId));
});

categoriesRouter.post("/:categoryId/processes", (req, res) => {
  const { name, description } = req.body ?? {};
  if (!name || typeof name !== "string") {
    return res.status(400).json({ error: "name is required" });
  }
  res.status(201).json(models.createProcess(req.params.categoryId, name, description ?? ""));
});

categoriesRouter.post("/:categoryId/processes/reorder", (req, res) => {
  const { orderedIds } = req.body ?? {};
  if (!Array.isArray(orderedIds)) return res.status(400).json({ error: "orderedIds must be an array" });
  models.reorderProcesses(req.params.categoryId, orderedIds);
  res.status(204).end();
});
