import { Router } from "express";
import * as models from "../models";
import { renderManualHtml, ExportCategory } from "../pdfTemplate";
import { Category } from "../types";

export const printRouter = Router();

async function buildCategoryData(category: Category): Promise<ExportCategory> {
  const processes = await Promise.all(
    (await models.listProcesses(category.id)).map(async (process) => ({
      ...process,
      steps: await models.listSteps(process.id),
    }))
  );
  return { ...category, processes };
}

function generatedAt(): string {
  return new Date().toLocaleString("en-US", { dateStyle: "long", timeStyle: "short" });
}

printRouter.get("/all", async (_req, res) => {
  const categories = await Promise.all((await models.listCategories()).map(buildCategoryData));
  const html = renderManualHtml({
    title: "Company Process Manual",
    subtitle: "Complete operating procedures",
    categories,
    generatedAt: generatedAt(),
  });
  res.type("html").send(html);
});

printRouter.get("/category/:id", async (req, res) => {
  const category = (await models.listCategories()).find((c) => c.id === req.params.id);
  if (!category) return res.status(404).send("Not found");
  const data = await buildCategoryData(category);
  const html = renderManualHtml({
    title: category.name,
    subtitle: category.description || undefined,
    categories: [data],
    generatedAt: generatedAt(),
  });
  res.type("html").send(html);
});

printRouter.get("/process/:id", async (req, res) => {
  const process = await models.getProcess(req.params.id);
  if (!process) return res.status(404).send("Not found");
  const category = (await models.listCategories()).find((c) => c.id === process.category_id);
  if (!category) return res.status(404).send("Not found");
  const steps = await models.listSteps(req.params.id);
  const data: ExportCategory = { ...category, processes: [{ ...process, steps }] };
  const html = renderManualHtml({
    title: process.name,
    subtitle: process.description || undefined,
    categories: [data],
    generatedAt: generatedAt(),
  });
  res.type("html").send(html);
});
