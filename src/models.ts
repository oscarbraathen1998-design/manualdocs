import { randomUUID } from "crypto";
import { loadRawTree, saveRawTree } from "./blobStore";
import { Category, ManualTree, Process, Step } from "./types";

type CategoryNode = Category & { processes: (Process & { steps: Step[] })[] };

const now = () => new Date().toISOString();

async function loadTree(): Promise<ManualTree> {
  const raw = await loadRawTree();
  return raw as unknown as ManualTree;
}

async function saveTree(tree: ManualTree): Promise<void> {
  await saveRawTree(tree as unknown as { categories: any[] });
}

// ---------- Categories ----------

export async function listCategories(): Promise<Category[]> {
  const tree = await loadTree();
  return tree.categories.map(({ processes, ...rest }) => rest).sort((a, b) => a.position - b.position);
}

export async function createCategory(name: string, description = ""): Promise<Category> {
  const tree = await loadTree();
  const ts = now();
  const category: CategoryNode = {
    id: randomUUID(),
    name,
    description,
    position: tree.categories.length,
    created_at: ts,
    updated_at: ts,
    processes: [],
  };
  tree.categories.push(category);
  await saveTree(tree);
  const { processes, ...rest } = category;
  return rest;
}

export async function updateCategory(
  id: string,
  fields: Partial<Pick<Category, "name" | "description">>
): Promise<Category | null> {
  const tree = await loadTree();
  const category = tree.categories.find((c) => c.id === id);
  if (!category) return null;
  if (fields.name !== undefined) category.name = fields.name;
  if (fields.description !== undefined) category.description = fields.description;
  category.updated_at = now();
  await saveTree(tree);
  const { processes, ...rest } = category;
  return rest;
}

export async function deleteCategory(id: string): Promise<boolean> {
  const tree = await loadTree();
  const before = tree.categories.length;
  tree.categories = tree.categories.filter((c) => c.id !== id);
  if (tree.categories.length === before) return false;
  await saveTree(tree);
  return true;
}

export async function reorderCategories(orderedIds: string[]): Promise<void> {
  const tree = await loadTree();
  const byId = new Map(tree.categories.map((c) => [c.id, c]));
  orderedIds.forEach((id, index) => {
    const category = byId.get(id);
    if (category) category.position = index;
  });
  tree.categories.sort((a, b) => a.position - b.position);
  await saveTree(tree);
}

// ---------- Processes ----------

export async function listProcesses(categoryId: string): Promise<Process[]> {
  const tree = await loadTree();
  const category = tree.categories.find((c) => c.id === categoryId);
  if (!category) return [];
  return category.processes.map(({ steps, ...rest }) => rest).sort((a, b) => a.position - b.position);
}

export async function getProcess(id: string): Promise<Process | null> {
  const tree = await loadTree();
  for (const category of tree.categories) {
    const process = category.processes.find((p) => p.id === id);
    if (process) {
      const { steps, ...rest } = process;
      return rest;
    }
  }
  return null;
}

export async function createProcess(categoryId: string, name: string, description = ""): Promise<Process> {
  const tree = await loadTree();
  const category = tree.categories.find((c) => c.id === categoryId);
  if (!category) throw new Error("Category not found");
  const ts = now();
  const process = {
    id: randomUUID(),
    category_id: categoryId,
    name,
    description,
    position: category.processes.length,
    created_at: ts,
    updated_at: ts,
    steps: [] as Step[],
  };
  category.processes.push(process);
  await saveTree(tree);
  const { steps, ...rest } = process;
  return rest;
}

export async function updateProcess(
  id: string,
  fields: Partial<Pick<Process, "name" | "description">>
): Promise<Process | null> {
  const tree = await loadTree();
  for (const category of tree.categories) {
    const process = category.processes.find((p) => p.id === id);
    if (process) {
      if (fields.name !== undefined) process.name = fields.name;
      if (fields.description !== undefined) process.description = fields.description;
      process.updated_at = now();
      await saveTree(tree);
      const { steps, ...rest } = process;
      return rest;
    }
  }
  return null;
}

export async function deleteProcess(id: string): Promise<boolean> {
  const tree = await loadTree();
  for (const category of tree.categories) {
    const before = category.processes.length;
    category.processes = category.processes.filter((p) => p.id !== id);
    if (category.processes.length !== before) {
      await saveTree(tree);
      return true;
    }
  }
  return false;
}

export async function reorderProcesses(categoryId: string, orderedIds: string[]): Promise<void> {
  const tree = await loadTree();
  const category = tree.categories.find((c) => c.id === categoryId);
  if (!category) return;
  const byId = new Map(category.processes.map((p) => [p.id, p]));
  orderedIds.forEach((id, index) => {
    const process = byId.get(id);
    if (process) process.position = index;
  });
  category.processes.sort((a, b) => a.position - b.position);
  await saveTree(tree);
}

// ---------- Steps ----------

export async function listSteps(processId: string): Promise<Step[]> {
  const tree = await loadTree();
  for (const category of tree.categories) {
    const process = category.processes.find((p) => p.id === processId);
    if (process) return [...process.steps].sort((a, b) => a.position - b.position);
  }
  return [];
}

export async function getStep(id: string): Promise<Step | null> {
  const tree = await loadTree();
  for (const category of tree.categories) {
    for (const process of category.processes) {
      const step = process.steps.find((s) => s.id === id);
      if (step) return step;
    }
  }
  return null;
}

export async function createStep(processId: string, title = "", instructions = ""): Promise<Step> {
  const tree = await loadTree();
  for (const category of tree.categories) {
    const process = category.processes.find((p) => p.id === processId);
    if (process) {
      const ts = now();
      const step: Step = {
        id: randomUUID(),
        process_id: processId,
        position: process.steps.length,
        title,
        instructions,
        image_path: null,
        annotations: [],
        created_at: ts,
        updated_at: ts,
      };
      process.steps.push(step);
      await saveTree(tree);
      return step;
    }
  }
  throw new Error("Process not found");
}

export async function updateStep(
  id: string,
  fields: Partial<Pick<Step, "title" | "instructions" | "annotations" | "image_path">>
): Promise<Step | null> {
  const tree = await loadTree();
  for (const category of tree.categories) {
    for (const process of category.processes) {
      const step = process.steps.find((s) => s.id === id);
      if (step) {
        if (fields.title !== undefined) step.title = fields.title;
        if (fields.instructions !== undefined) step.instructions = fields.instructions;
        if (fields.annotations !== undefined) step.annotations = fields.annotations;
        if (fields.image_path !== undefined) step.image_path = fields.image_path;
        step.updated_at = now();
        await saveTree(tree);
        return step;
      }
    }
  }
  return null;
}

export async function deleteStep(id: string): Promise<boolean> {
  const tree = await loadTree();
  for (const category of tree.categories) {
    for (const process of category.processes) {
      const before = process.steps.length;
      process.steps = process.steps.filter((s) => s.id !== id);
      if (process.steps.length !== before) {
        await saveTree(tree);
        return true;
      }
    }
  }
  return false;
}

export async function reorderSteps(processId: string, orderedIds: string[]): Promise<void> {
  const tree = await loadTree();
  for (const category of tree.categories) {
    const process = category.processes.find((p) => p.id === processId);
    if (process) {
      const byId = new Map(process.steps.map((s) => [s.id, s]));
      orderedIds.forEach((id, index) => {
        const step = byId.get(id);
        if (step) step.position = index;
      });
      process.steps.sort((a, b) => a.position - b.position);
      await saveTree(tree);
      return;
    }
  }
}

// ---------- Tree ----------

export async function getManualTree(): Promise<ManualTree> {
  const tree = await loadTree();
  return {
    categories: tree.categories
      .map((category) => ({
        ...category,
        processes: category.processes
          .map((process) => ({ ...process, steps: [...process.steps].sort((a, b) => a.position - b.position) }))
          .sort((a, b) => a.position - b.position),
      }))
      .sort((a, b) => a.position - b.position),
  };
}
