import express from "express";
import cors from "cors";
import path from "path";
import "./db";
import { categoriesRouter } from "./routes/categories";
import { processesRouter } from "./routes/processes";
import { stepsRouter } from "./routes/steps";
import { exportRouter } from "./routes/export";
import { getManualTree } from "./models";

const app = express();
const PORT = process.env.PORT ? Number(process.env.PORT) : 4000;

app.use(cors());
app.use(express.json({ limit: "5mb" }));
app.use("/uploads", express.static(path.join(__dirname, "..", "uploads")));

app.get("/api/tree", (_req, res) => {
  res.json(getManualTree());
});

app.use("/api/categories", categoriesRouter);
app.use("/api/processes", processesRouter);
app.use("/api/steps", stepsRouter);
app.use("/api/export", exportRouter);

app.use((err: any, _req: express.Request, res: express.Response, _next: express.NextFunction) => {
  console.error(err);
  res.status(500).json({ error: err?.message ?? "Internal server error" });
});

app.listen(PORT, () => {
  console.log(`manualdocs server listening on http://localhost:${PORT}`);
});
