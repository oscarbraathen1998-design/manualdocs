import { Router } from "express";
import * as models from "../models";

export const processesRouter = Router();

processesRouter.get("/:id", (req, res) => {
  const process = models.getProcess(req.params.id);
  if (!process) return res.status(404).json({ error: "not found" });
  res.json(process);
});

processesRouter.patch("/:id", (req, res) => {
  const { name, description } = req.body ?? {};
  const updated = models.updateProcess(req.params.id, { name, description });
  if (!updated) return res.status(404).json({ error: "not found" });
  res.json(updated);
});

processesRouter.delete("/:id", (req, res) => {
  const ok = models.deleteProcess(req.params.id);
  if (!ok) return res.status(404).json({ error: "not found" });
  res.status(204).end();
});

processesRouter.get("/:id/steps", (req, res) => {
  res.json(models.listSteps(req.params.id));
});

processesRouter.post("/:id/steps", (req, res) => {
  const { title, instructions } = req.body ?? {};
  res.status(201).json(models.createStep(req.params.id, title ?? "", instructions ?? ""));
});

processesRouter.post("/:id/steps/reorder", (req, res) => {
  const { orderedIds } = req.body ?? {};
  if (!Array.isArray(orderedIds)) return res.status(400).json({ error: "orderedIds must be an array" });
  models.reorderSteps(req.params.id, orderedIds);
  res.status(204).end();
});
