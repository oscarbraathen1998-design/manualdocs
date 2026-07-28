import { Router } from "express";
import { exportAllToPdf, exportCategoryToPdf, exportProcessToPdf } from "../pdf";
import * as models from "../models";

export const exportRouter = Router();

function slugify(name: string): string {
  return name
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/(^-|-$)/g, "") || "manual";
}

exportRouter.get("/all", async (_req, res) => {
  try {
    const pdf = await exportAllToPdf();
    res.setHeader("Content-Type", "application/pdf");
    res.setHeader("Content-Disposition", `attachment; filename="process-manual.pdf"`);
    res.send(pdf);
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: "Failed to generate PDF" });
  }
});

exportRouter.get("/category/:id", async (req, res) => {
  try {
    const categories = models.listCategories();
    const category = categories.find((c) => c.id === req.params.id);
    const pdf = await exportCategoryToPdf(req.params.id);
    if (!pdf || !category) return res.status(404).json({ error: "not found" });
    res.setHeader("Content-Type", "application/pdf");
    res.setHeader("Content-Disposition", `attachment; filename="${slugify(category.name)}.pdf"`);
    res.send(pdf);
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: "Failed to generate PDF" });
  }
});

exportRouter.get("/process/:id", async (req, res) => {
  try {
    const process = models.getProcess(req.params.id);
    const pdf = await exportProcessToPdf(req.params.id);
    if (!pdf || !process) return res.status(404).json({ error: "not found" });
    res.setHeader("Content-Type", "application/pdf");
    res.setHeader("Content-Disposition", `attachment; filename="${slugify(process.name)}.pdf"`);
    res.send(pdf);
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: "Failed to generate PDF" });
  }
});
