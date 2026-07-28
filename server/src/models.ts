import { randomUUID } from "crypto";
import { db } from "./db";
import { Category, ManualTree, Process, Step, StepRow } from "./types";

const now = () => new Date().toISOString();

function nextPosition(table: string, whereCol: string, whereVal: string): number {
  const row = db
    .prepare(`SELECT COALESCE(MAX(position), -1) + 1 AS pos FROM ${table} WHERE ${whereCol} = ?`)
    .get(whereVal) as { pos: number };
  return row.pos;
}

function rowToStep(row: StepRow): Step {
  return { ...row, annotations: JSON.parse(row.annotations || "[]") };
}

// ---------- Categories ----------

export function listCategories(): Category[] {
  return db.prepare(`SELECT * FROM categories ORDER BY position ASC`).all() as Category[];
}

export function createCategory(name: string, description = ""): Category {
  const id = randomUUID();
  const ts = now();
  const pos = (db.prepare(`SELECT COALESCE(MAX(position), -1) + 1 AS pos FROM categories`).get() as { pos: number }).pos;
  db.prepare(
    `INSERT INTO categories (id, name, description, position, created_at, updated_at) VALUES (?, ?, ?, ?, ?, ?)`
  ).run(id, name, description, pos, ts, ts);
  return db.prepare(`SELECT * FROM categories WHERE id = ?`).get(id) as Category;
}

export function updateCategory(id: string, fields: Partial<Pick<Category, "name" | "description">>): Category | null {
  const existing = db.prepare(`SELECT * FROM categories WHERE id = ?`).get(id) as Category | undefined;
  if (!existing) return null;
  const name = fields.name ?? existing.name;
  const description = fields.description ?? existing.description;
  db.prepare(`UPDATE categories SET name = ?, description = ?, updated_at = ? WHERE id = ?`).run(
    name,
    description,
    now(),
    id
  );
  return db.prepare(`SELECT * FROM categories WHERE id = ?`).get(id) as Category;
}

export function deleteCategory(id: string): boolean {
  const result = db.prepare(`DELETE FROM categories WHERE id = ?`).run(id);
  return result.changes > 0;
}

export function reorderCategories(orderedIds: string[]): void {
  const stmt = db.prepare(`UPDATE categories SET position = ?, updated_at = ? WHERE id = ?`);
  const ts = now();
  const tx = db.transaction((ids: string[]) => {
    ids.forEach((id, index) => stmt.run(index, ts, id));
  });
  tx(orderedIds);
}

// ---------- Processes ----------

export function listProcesses(categoryId: string): Process[] {
  return db
    .prepare(`SELECT * FROM processes WHERE category_id = ? ORDER BY position ASC`)
    .all(categoryId) as Process[];
}

export function getProcess(id: string): Process | null {
  return (db.prepare(`SELECT * FROM processes WHERE id = ?`).get(id) as Process) ?? null;
}

export function createProcess(categoryId: string, name: string, description = ""): Process {
  const id = randomUUID();
  const ts = now();
  const pos = nextPosition("processes", "category_id", categoryId);
  db.prepare(
    `INSERT INTO processes (id, category_id, name, description, position, created_at, updated_at) VALUES (?, ?, ?, ?, ?, ?, ?)`
  ).run(id, categoryId, name, description, pos, ts, ts);
  return getProcess(id)!;
}

export function updateProcess(id: string, fields: Partial<Pick<Process, "name" | "description">>): Process | null {
  const existing = getProcess(id);
  if (!existing) return null;
  const name = fields.name ?? existing.name;
  const description = fields.description ?? existing.description;
  db.prepare(`UPDATE processes SET name = ?, description = ?, updated_at = ? WHERE id = ?`).run(
    name,
    description,
    now(),
    id
  );
  return getProcess(id);
}

export function deleteProcess(id: string): boolean {
  const result = db.prepare(`DELETE FROM processes WHERE id = ?`).run(id);
  return result.changes > 0;
}

export function reorderProcesses(categoryId: string, orderedIds: string[]): void {
  const stmt = db.prepare(`UPDATE processes SET position = ?, updated_at = ? WHERE id = ? AND category_id = ?`);
  const ts = now();
  const tx = db.transaction((ids: string[]) => {
    ids.forEach((id, index) => stmt.run(index, ts, id, categoryId));
  });
  tx(orderedIds);
}

// ---------- Steps ----------

export function listSteps(processId: string): Step[] {
  const rows = db
    .prepare(`SELECT * FROM steps WHERE process_id = ? ORDER BY position ASC`)
    .all(processId) as StepRow[];
  return rows.map(rowToStep);
}

export function getStep(id: string): Step | null {
  const row = db.prepare(`SELECT * FROM steps WHERE id = ?`).get(id) as StepRow | undefined;
  return row ? rowToStep(row) : null;
}

export function createStep(processId: string, title = "", instructions = ""): Step {
  const id = randomUUID();
  const ts = now();
  const pos = nextPosition("steps", "process_id", processId);
  db.prepare(
    `INSERT INTO steps (id, process_id, position, title, instructions, image_path, annotations, created_at, updated_at)
     VALUES (?, ?, ?, ?, ?, NULL, '[]', ?, ?)`
  ).run(id, processId, pos, title, instructions, ts, ts);
  return getStep(id)!;
}

export function updateStep(
  id: string,
  fields: Partial<Pick<Step, "title" | "instructions" | "annotations" | "image_path">>
): Step | null {
  const existing = getStep(id);
  if (!existing) return null;
  const title = fields.title ?? existing.title;
  const instructions = fields.instructions ?? existing.instructions;
  const annotations = fields.annotations ?? existing.annotations;
  const image_path = fields.image_path === undefined ? existing.image_path : fields.image_path;
  db.prepare(
    `UPDATE steps SET title = ?, instructions = ?, annotations = ?, image_path = ?, updated_at = ? WHERE id = ?`
  ).run(title, instructions, JSON.stringify(annotations), image_path, now(), id);
  return getStep(id);
}

export function deleteStep(id: string): boolean {
  const result = db.prepare(`DELETE FROM steps WHERE id = ?`).run(id);
  return result.changes > 0;
}

export function reorderSteps(processId: string, orderedIds: string[]): void {
  const stmt = db.prepare(`UPDATE steps SET position = ?, updated_at = ? WHERE id = ? AND process_id = ?`);
  const ts = now();
  const tx = db.transaction((ids: string[]) => {
    ids.forEach((id, index) => stmt.run(index, ts, id, processId));
  });
  tx(orderedIds);
}

// ---------- Tree ----------

export function getManualTree(): ManualTree {
  const categories = listCategories();
  return {
    categories: categories.map((category) => {
      const processes = listProcesses(category.id);
      return {
        ...category,
        processes: processes.map((process) => ({
          ...process,
          steps: listSteps(process.id),
        })),
      };
    }),
  };
}
