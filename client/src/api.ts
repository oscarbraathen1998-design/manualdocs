import type { Category, ManualTree, Process, Step, Annotation } from "./types";

async function request<T>(url: string, options?: RequestInit): Promise<T> {
  const res = await fetch(url, {
    headers: options?.body ? { "Content-Type": "application/json" } : undefined,
    ...options,
  });
  if (!res.ok) {
    const body = await res.json().catch(() => ({}));
    throw new Error(body.error || `Request failed: ${res.status}`);
  }
  if (res.status === 204) return undefined as T;
  return res.json() as Promise<T>;
}

export const api = {
  getTree: () => request<ManualTree>("/api/tree"),

  createCategory: (name: string, description = "") =>
    request<Category>("/api/categories", { method: "POST", body: JSON.stringify({ name, description }) }),
  updateCategory: (id: string, fields: Partial<Pick<Category, "name" | "description">>) =>
    request<Category>(`/api/categories/${id}`, { method: "PATCH", body: JSON.stringify(fields) }),
  deleteCategory: (id: string) => request<void>(`/api/categories/${id}`, { method: "DELETE" }),
  reorderCategories: (orderedIds: string[]) =>
    request<void>(`/api/categories/reorder`, { method: "POST", body: JSON.stringify({ orderedIds }) }),

  createProcess: (categoryId: string, name: string, description = "") =>
    request<Process>(`/api/categories/${categoryId}/processes`, {
      method: "POST",
      body: JSON.stringify({ name, description }),
    }),
  updateProcess: (id: string, fields: Partial<Pick<Process, "name" | "description">>) =>
    request<Process>(`/api/processes/${id}`, { method: "PATCH", body: JSON.stringify(fields) }),
  deleteProcess: (id: string) => request<void>(`/api/processes/${id}`, { method: "DELETE" }),
  reorderProcesses: (categoryId: string, orderedIds: string[]) =>
    request<void>(`/api/categories/${categoryId}/processes/reorder`, {
      method: "POST",
      body: JSON.stringify({ orderedIds }),
    }),

  createStep: (processId: string, title = "", instructions = "") =>
    request<Step>(`/api/processes/${processId}/steps`, {
      method: "POST",
      body: JSON.stringify({ title, instructions }),
    }),
  updateStep: (id: string, fields: Partial<Pick<Step, "title" | "instructions" | "annotations">>) =>
    request<Step>(`/api/steps/${id}`, { method: "PATCH", body: JSON.stringify(fields) }),
  deleteStep: (id: string) => request<void>(`/api/steps/${id}`, { method: "DELETE" }),
  reorderSteps: (processId: string, orderedIds: string[]) =>
    request<void>(`/api/processes/${processId}/steps/reorder`, {
      method: "POST",
      body: JSON.stringify({ orderedIds }),
    }),

  uploadStepImage: async (id: string, file: File | Blob): Promise<Step> => {
    const form = new FormData();
    form.append("image", file, file instanceof File ? file.name : "pasted-image.png");
    const res = await fetch(`/api/steps/${id}/image`, { method: "POST", body: form });
    if (!res.ok) {
      const body = await res.json().catch(() => ({}));
      throw new Error(body.error || `Upload failed: ${res.status}`);
    }
    return res.json();
  },
  deleteStepImage: (id: string) => request<Step>(`/api/steps/${id}/image`, { method: "DELETE" }),

  exportAllUrl: () => `/api/export/all`,
  exportCategoryUrl: (id: string) => `/api/export/category/${id}`,
  exportProcessUrl: (id: string) => `/api/export/process/${id}`,
};

export type { Annotation };
