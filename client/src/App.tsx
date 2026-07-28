import { useEffect, useState } from "react";
import type { ManualTree } from "./types";
import { api } from "./api";
import Sidebar from "./components/Sidebar";
import ProcessView from "./components/ProcessView";
import {
  upsertCategory,
  removeCategory,
  reorderCategoriesLocal,
  upsertProcess,
  removeProcess,
  reorderProcessesLocal,
  upsertStep,
  removeStep,
  reorderStepsLocal,
  reorder,
} from "./treeUtils";
import "./app.css";

export default function App() {
  const [tree, setTree] = useState<ManualTree | null>(null);
  const [selectedCategoryId, setSelectedCategoryId] = useState<string | null>(null);
  const [selectedProcessId, setSelectedProcessId] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    api
      .getTree()
      .then(setTree)
      .catch((e) => setError(e.message));
  }, []);

  function showError(e: unknown) {
    setError(e instanceof Error ? e.message : "Something went wrong");
  }

  if (error) {
    return (
      <div className="fatal-error">
        <p>Couldn't reach the server: {error}</p>
      </div>
    );
  }

  if (!tree) {
    return <div className="loading">Loading manual...</div>;
  }

  const selectedCategory = tree.categories.find((c) => c.id === selectedCategoryId);
  const selectedProcess = selectedCategory?.processes.find((p) => p.id === selectedProcessId);

  async function handleAddCategory() {
    try {
      const category = await api.createCategory("New category");
      setTree((t) => upsertCategory(t!, category));
    } catch (e) {
      showError(e);
    }
  }

  async function handleRenameCategory(categoryId: string, name: string) {
    try {
      const category = await api.updateCategory(categoryId, { name });
      setTree((t) => upsertCategory(t!, category));
    } catch (e) {
      showError(e);
    }
  }

  async function handleDeleteCategory(categoryId: string) {
    if (!confirm("Delete this category and everything inside it?")) return;
    try {
      await api.deleteCategory(categoryId);
      setTree((t) => removeCategory(t!, categoryId));
      if (selectedCategoryId === categoryId) {
        setSelectedCategoryId(null);
        setSelectedProcessId(null);
      }
    } catch (e) {
      showError(e);
    }
  }

  async function handleMoveCategory(categoryId: string, direction: -1 | 1) {
    if (!tree) return;
    const index = tree.categories.findIndex((c) => c.id === categoryId);
    const reordered = reorder(tree.categories, index, direction);
    if (reordered === tree.categories) return;
    const orderedIds = reordered.map((c) => c.id);
    setTree(reorderCategoriesLocal(tree, orderedIds));
    try {
      await api.reorderCategories(orderedIds);
    } catch (e) {
      showError(e);
    }
  }

  async function handleAddProcess(categoryId: string) {
    try {
      const process = await api.createProcess(categoryId, "New process");
      setTree((t) => upsertProcess(t!, categoryId, process));
      setSelectedCategoryId(categoryId);
      setSelectedProcessId(process.id);
    } catch (e) {
      showError(e);
    }
  }

  async function handleUpdateProcess(
    categoryId: string,
    processId: string,
    fields: { name?: string; description?: string }
  ) {
    try {
      const process = await api.updateProcess(processId, fields);
      setTree((t) => upsertProcess(t!, categoryId, process));
    } catch (e) {
      showError(e);
    }
  }

  async function handleDeleteProcess(categoryId: string, processId: string) {
    if (!confirm("Delete this process and all its steps?")) return;
    try {
      await api.deleteProcess(processId);
      setTree((t) => removeProcess(t!, categoryId, processId));
      if (selectedProcessId === processId) setSelectedProcessId(null);
    } catch (e) {
      showError(e);
    }
  }

  async function handleMoveProcess(categoryId: string, processId: string, direction: -1 | 1) {
    if (!tree) return;
    const category = tree.categories.find((c) => c.id === categoryId);
    if (!category) return;
    const index = category.processes.findIndex((p) => p.id === processId);
    const reordered = reorder(category.processes, index, direction);
    if (reordered === category.processes) return;
    const orderedIds = reordered.map((p) => p.id);
    setTree(reorderProcessesLocal(tree, categoryId, orderedIds));
    try {
      await api.reorderProcesses(categoryId, orderedIds);
    } catch (e) {
      showError(e);
    }
  }

  async function handleAddStep(processId: string) {
    try {
      const step = await api.createStep(processId);
      setTree((t) => upsertStep(t!, processId, step));
    } catch (e) {
      showError(e);
    }
  }

  async function handleUpdateStep(processId: string, stepId: string, fields: Parameters<typeof api.updateStep>[1]) {
    try {
      const step = await api.updateStep(stepId, fields);
      setTree((t) => upsertStep(t!, processId, step));
    } catch (e) {
      showError(e);
    }
  }

  async function handleDeleteStep(processId: string, stepId: string) {
    if (!confirm("Delete this step?")) return;
    try {
      await api.deleteStep(stepId);
      setTree((t) => removeStep(t!, processId, stepId));
    } catch (e) {
      showError(e);
    }
  }

  async function handleMoveStep(processId: string, stepId: string, direction: -1 | 1) {
    if (!tree) return;
    const category = tree.categories.find((c) => c.processes.some((p) => p.id === processId));
    const process = category?.processes.find((p) => p.id === processId);
    if (!process) return;
    const index = process.steps.findIndex((s) => s.id === stepId);
    const reordered = reorder(process.steps, index, direction);
    if (reordered === process.steps) return;
    const orderedIds = reordered.map((s) => s.id);
    setTree(reorderStepsLocal(tree, processId, orderedIds));
    try {
      await api.reorderSteps(processId, orderedIds);
    } catch (e) {
      showError(e);
    }
  }

  async function handleUploadStepImage(processId: string, stepId: string, file: File | Blob) {
    try {
      const step = await api.uploadStepImage(stepId, file);
      setTree((t) => upsertStep(t!, processId, step));
    } catch (e) {
      showError(e);
    }
  }

  async function handleDeleteStepImage(processId: string, stepId: string) {
    try {
      const step = await api.deleteStepImage(stepId);
      setTree((t) => upsertStep(t!, processId, step));
    } catch (e) {
      showError(e);
    }
  }

  return (
    <div className="app-shell">
      <Sidebar
        tree={tree}
        selectedProcessId={selectedProcessId}
        onSelectProcess={(categoryId, processId) => {
          setSelectedCategoryId(categoryId);
          setSelectedProcessId(processId);
        }}
        onAddCategory={handleAddCategory}
        onRenameCategory={handleRenameCategory}
        onDeleteCategory={handleDeleteCategory}
        onMoveCategory={handleMoveCategory}
        onExportCategory={(categoryId) => window.open(api.exportCategoryUrl(categoryId), "_blank")}
        onAddProcess={handleAddProcess}
        onDeleteProcess={handleDeleteProcess}
        onMoveProcess={handleMoveProcess}
        onExportAll={() => window.open(api.exportAllUrl(), "_blank")}
      />
      <main className="main-panel">
        {selectedProcess && selectedCategoryId ? (
          <ProcessView
            process={selectedProcess}
            onUpdateProcess={(fields) => handleUpdateProcess(selectedCategoryId, selectedProcess.id, fields)}
            onAddStep={() => handleAddStep(selectedProcess.id)}
            onUpdateStep={(stepId, fields) => handleUpdateStep(selectedProcess.id, stepId, fields)}
            onDeleteStep={(stepId) => handleDeleteStep(selectedProcess.id, stepId)}
            onMoveStep={(stepId, direction) => handleMoveStep(selectedProcess.id, stepId, direction)}
            onUploadStepImage={(stepId, file) => handleUploadStepImage(selectedProcess.id, stepId, file)}
            onDeleteStepImage={(stepId) => handleDeleteStepImage(selectedProcess.id, stepId)}
            onExport={() => window.open(api.exportProcessUrl(selectedProcess.id), "_blank")}
          />
        ) : (
          <div className="empty-state main-empty-state">
            <h2>Welcome to your process manual</h2>
            <p>Select a process on the left, or add a new category and process to get started.</p>
          </div>
        )}
      </main>
    </div>
  );
}
