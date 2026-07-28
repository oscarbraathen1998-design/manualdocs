import type { Category, ManualTree, Process, Step } from "./types";

type CategoryNode = Category & { processes: (Process & { steps: Step[] })[] };
type ProcessNode = Process & { steps: Step[] };

export function upsertCategory(tree: ManualTree, category: Category): ManualTree {
  const existing = tree.categories.find((c) => c.id === category.id);
  if (existing) {
    return { categories: tree.categories.map((c) => (c.id === category.id ? { ...c, ...category } : c)) };
  }
  return { categories: [...tree.categories, { ...category, processes: [] }] };
}

export function removeCategory(tree: ManualTree, categoryId: string): ManualTree {
  return { categories: tree.categories.filter((c) => c.id !== categoryId) };
}

export function reorderCategoriesLocal(tree: ManualTree, orderedIds: string[]): ManualTree {
  const byId = new Map(tree.categories.map((c) => [c.id, c]));
  return { categories: orderedIds.map((id) => byId.get(id)!).filter(Boolean) };
}

export function upsertProcess(tree: ManualTree, categoryId: string, process: Process): ManualTree {
  return {
    categories: tree.categories.map((c): CategoryNode => {
      if (c.id !== categoryId) return c;
      const existing = c.processes.find((p) => p.id === process.id);
      const processes = existing
        ? c.processes.map((p) => (p.id === process.id ? { ...p, ...process } : p))
        : [...c.processes, { ...process, steps: [] }];
      return { ...c, processes };
    }),
  };
}

export function removeProcess(tree: ManualTree, categoryId: string, processId: string): ManualTree {
  return {
    categories: tree.categories.map((c) =>
      c.id !== categoryId ? c : { ...c, processes: c.processes.filter((p) => p.id !== processId) }
    ),
  };
}

export function reorderProcessesLocal(tree: ManualTree, categoryId: string, orderedIds: string[]): ManualTree {
  return {
    categories: tree.categories.map((c) => {
      if (c.id !== categoryId) return c;
      const byId = new Map(c.processes.map((p) => [p.id, p]));
      return { ...c, processes: orderedIds.map((id) => byId.get(id)!).filter(Boolean) };
    }),
  };
}

export function upsertStep(tree: ManualTree, processId: string, step: Step): ManualTree {
  return {
    categories: tree.categories.map((c) => ({
      ...c,
      processes: c.processes.map((p): ProcessNode => {
        if (p.id !== processId) return p;
        const existing = p.steps.find((s) => s.id === step.id);
        const steps = existing ? p.steps.map((s) => (s.id === step.id ? step : s)) : [...p.steps, step];
        return { ...p, steps };
      }),
    })),
  };
}

export function removeStep(tree: ManualTree, processId: string, stepId: string): ManualTree {
  return {
    categories: tree.categories.map((c) => ({
      ...c,
      processes: c.processes.map((p) =>
        p.id !== processId ? p : { ...p, steps: p.steps.filter((s) => s.id !== stepId) }
      ),
    })),
  };
}

export function reorderStepsLocal(tree: ManualTree, processId: string, orderedIds: string[]): ManualTree {
  return {
    categories: tree.categories.map((c) => ({
      ...c,
      processes: c.processes.map((p) => {
        if (p.id !== processId) return p;
        const byId = new Map(p.steps.map((s) => [s.id, s]));
        return { ...p, steps: orderedIds.map((id) => byId.get(id)!).filter(Boolean) };
      }),
    })),
  };
}

export function reorder<T>(items: T[], index: number, direction: -1 | 1): T[] {
  const target = index + direction;
  if (target < 0 || target >= items.length) return items;
  const copy = [...items];
  [copy[index], copy[target]] = [copy[target], copy[index]];
  return copy;
}
