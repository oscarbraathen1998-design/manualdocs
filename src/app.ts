import express from "express";
import cors from "cors";
import { categoriesRouter } from "./routes/categories";
import { processesRouter } from "./routes/processes";
import { stepsRouter } from "./routes/steps";
import { uploadsRouter } from "./routes/uploads";
import { printRouter } from "./routes/print";
import { getManualTree } from "./models";

// Netlify rewrites /api/* to this exact function path (see netlify.toml), so
// routes are mounted under it rather than under a plain "/api" prefix.
export const FUNCTION_BASE = "/.netlify/functions/api";

export const app = express();

app.use(cors());
app.use(express.json({ limit: "5mb" }));

app.get(`${FUNCTION_BASE}/tree`, async (_req, res) => {
  res.json(await getManualTree());
});

app.use(`${FUNCTION_BASE}/categories`, categoriesRouter);
app.use(`${FUNCTION_BASE}/processes`, processesRouter);
app.use(`${FUNCTION_BASE}/steps`, stepsRouter);
app.use(`${FUNCTION_BASE}/uploads`, uploadsRouter);
app.use(`${FUNCTION_BASE}/print`, printRouter);

app.use((err: any, _req: express.Request, res: express.Response, _next: express.NextFunction) => {
  console.error(err);
  res.status(500).json({ error: err?.message ?? "Internal server error" });
});
