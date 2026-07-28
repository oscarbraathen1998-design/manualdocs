import path from "path";
import fs from "fs";
import { chromium } from "playwright";
import * as models from "./models";
import { renderManualHtml, ExportCategory } from "./pdfTemplate";
import { Category, Process, Step } from "./types";

const uploadsDir = path.join(__dirname, "..", "uploads");

const MIME_BY_EXT: Record<string, string> = {
  ".png": "image/png",
  ".jpg": "image/jpeg",
  ".jpeg": "image/jpeg",
  ".gif": "image/gif",
  ".webp": "image/webp",
};

function loadImagesAsDataUris(categories: ExportCategory[]): Map<string, string> {
  const images = new Map<string, string>();
  for (const category of categories) {
    for (const process of category.processes) {
      for (const step of process.steps) {
        if (!step.image_path || images.has(step.image_path)) continue;
        const filePath = path.join(uploadsDir, path.basename(step.image_path));
        if (!fs.existsSync(filePath)) continue;
        const ext = path.extname(filePath).toLowerCase();
        const mime = MIME_BY_EXT[ext] ?? "image/png";
        const base64 = fs.readFileSync(filePath).toString("base64");
        images.set(step.image_path, `data:${mime};base64,${base64}`);
      }
    }
  }
  return images;
}

function buildCategoryData(category: Category): ExportCategory {
  const processes = models.listProcesses(category.id).map((process) => ({
    ...process,
    steps: models.listSteps(process.id),
  }));
  return { ...category, processes };
}

export async function exportAllToPdf(): Promise<Buffer> {
  const categories = models.listCategories().map(buildCategoryData);
  return renderPdf({
    title: "Company Process Manual",
    subtitle: "Complete operating procedures",
    categories,
  });
}

export async function exportCategoryToPdf(categoryId: string): Promise<Buffer | null> {
  const category = models.listCategories().find((c) => c.id === categoryId);
  if (!category) return null;
  const data = buildCategoryData(category);
  return renderPdf({
    title: category.name,
    subtitle: category.description || undefined,
    categories: [data],
  });
}

export async function exportProcessToPdf(processId: string): Promise<Buffer | null> {
  const process = models.getProcess(processId);
  if (!process) return null;
  const category = models.listCategories().find((c) => c.id === process.category_id);
  if (!category) return null;
  const steps = models.listSteps(processId);
  const data: ExportCategory = {
    ...category,
    processes: [{ ...process, steps }],
  };
  return renderPdf({
    title: process.name,
    subtitle: process.description || undefined,
    categories: [data],
  });
}

async function renderPdf(params: { title: string; subtitle?: string; categories: ExportCategory[] }): Promise<Buffer> {
  const images = loadImagesAsDataUris(params.categories);
  const html = renderManualHtml({
    title: params.title,
    subtitle: params.subtitle,
    categories: params.categories,
    images,
    generatedAt: new Date().toLocaleString("en-US", { dateStyle: "long", timeStyle: "short" }),
  });

  const browser = await chromium.launch(
    process.env.PLAYWRIGHT_CHROMIUM_PATH ? { executablePath: process.env.PLAYWRIGHT_CHROMIUM_PATH } : undefined
  );
  try {
    const page = await browser.newPage();
    await page.setContent(html, { waitUntil: "load" });
    const pdf = await page.pdf({
      format: "A4",
      printBackground: true,
    });
    return pdf;
  } finally {
    await browser.close();
  }
}
