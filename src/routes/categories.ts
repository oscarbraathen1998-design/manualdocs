import { Router } from "express";
import * as models from "../models";

export const categoriesRouter = Router();

categoriesRouter.get("/", async (_req, res) => {
  res.json(await models.listCategories());
});

categoriesRouter.post("/", async (req, res) => {
  const { name, description } = req.body ?? {};
  if (!name || typeof name !== "string") {
    return res.status(400).json({ error: "name is required" });
  }
  res.status(201).json(await models.createCategory(name, description ?? ""));
});

categoriesRouter.patch("/:id", async (req, res) => {
  const { name, description } = req.body ?? {};
  const updated = await models.updateCategory(req.params.id, { name, description });
  if (!updated) return res.status(404).json({ error: "not found" });
  res.json(updated);
});

categoriesRouter.delete("/:id", async (req, res) => {
  const ok = await models.deleteCategory(req.params.id);
  if (!ok) return res.status(404).json({ error: "not found" });
  res.status(204).end();
});

categoriesRouter.post("/reorder", async (req, res) => {
  const { orderedIds } = req.body ?? {};
  if (!Array.isArray(orderedIds)) return res.status(400).json({ error: "orderedIds must be an array" });
  await models.reorderCategories(orderedIds);
  res.status(204).end();
});

categoriesRouter.get("/:categoryId/processes", async (req, res) => {
  res.json(await models.listProcesses(req.params.categoryId));
});

categoriesRouter.post("/:categoryId/processes", async (req, res) => {
  const { name, description } = req.body ?? {};
  if (!name || typeof name !== "string") {
    return res.status(400).json({ error: "name is required" });
  }
  res.status(201).json(await models.createProcess(req.params.categoryId, name, description ?? ""));
});

categoriesRouter.post("/:categoryId/processes/reorder", async (req, res) => {
  const { orderedIds } = req.body ?? {};
  if (!Array.isArray(orderedIds)) return res.status(400).json({ error: "orderedIds must be an array" });
  await models.reorderProcesses(req.params.categoryId, orderedIds);
  res.status(204).end();
});
