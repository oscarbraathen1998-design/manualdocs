import { useState } from "react";
import type { ManualTree } from "../types";

interface Props {
  tree: ManualTree;
  selectedProcessId: string | null;
  onSelectProcess: (categoryId: string, processId: string) => void;
  onAddCategory: () => void;
  onRenameCategory: (categoryId: string, name: string) => void;
  onDeleteCategory: (categoryId: string) => void;
  onMoveCategory: (categoryId: string, direction: -1 | 1) => void;
  onExportCategory: (categoryId: string) => void;
  onAddProcess: (categoryId: string) => void;
  onDeleteProcess: (categoryId: string, processId: string) => void;
  onMoveProcess: (categoryId: string, processId: string, direction: -1 | 1) => void;
  onExportAll: () => void;
}

export default function Sidebar({
  tree,
  selectedProcessId,
  onSelectProcess,
  onAddCategory,
  onRenameCategory,
  onDeleteCategory,
  onMoveCategory,
  onExportCategory,
  onAddProcess,
  onDeleteProcess,
  onMoveProcess,
  onExportAll,
}: Props) {
  const [collapsed, setCollapsed] = useState<Set<string>>(new Set());

  function toggleCollapsed(id: string) {
    setCollapsed((prev) => {
      const next = new Set(prev);
      if (next.has(id)) next.delete(id);
      else next.add(id);
      return next;
    });
  }

  return (
    <aside className="sidebar">
      <div className="sidebar-header">
        <h1>Process Manual</h1>
        <button type="button" className="btn-primary" onClick={onExportAll}>
          Export entire manual
        </button>
      </div>

      <div className="sidebar-tree">
        {tree.categories.map((category, cIndex) => {
          const isCollapsed = collapsed.has(category.id);
          return (
            <div className="category-block" key={category.id}>
              <div className="category-row">
                <button type="button" className="collapse-toggle" onClick={() => toggleCollapsed(category.id)}>
                  {isCollapsed ? "▸" : "▾"}
                </button>
                <input
                  className="category-name-input"
                  defaultValue={category.name}
                  onBlur={(e) => e.target.value !== category.name && onRenameCategory(category.id, e.target.value)}
                />
                <div className="row-actions">
                  <button type="button" title="Move up" disabled={cIndex === 0} onClick={() => onMoveCategory(category.id, -1)}>
                    ↑
                  </button>
                  <button
                    type="button"
                    title="Move down"
                    disabled={cIndex === tree.categories.length - 1}
                    onClick={() => onMoveCategory(category.id, 1)}
                  >
                    ↓
                  </button>
                  <button type="button" title="Export category to PDF" onClick={() => onExportCategory(category.id)}>
                    PDF
                  </button>
                  <button type="button" className="btn-danger-text" title="Delete category" onClick={() => onDeleteCategory(category.id)}>
                    ×
                  </button>
                </div>
              </div>

              {!isCollapsed && (
                <div className="process-list">
                  {category.processes.map((process, pIndex) => (
                    <div
                      key={process.id}
                      className={`process-row ${selectedProcessId === process.id ? "selected" : ""}`}
                      onClick={() => onSelectProcess(category.id, process.id)}
                    >
                      <span className="process-row-name">{process.name || "Untitled process"}</span>
                      <div className="row-actions">
                        <button
                          type="button"
                          title="Move up"
                          disabled={pIndex === 0}
                          onClick={(e) => {
                            e.stopPropagation();
                            onMoveProcess(category.id, process.id, -1);
                          }}
                        >
                          ↑
                        </button>
                        <button
                          type="button"
                          title="Move down"
                          disabled={pIndex === category.processes.length - 1}
                          onClick={(e) => {
                            e.stopPropagation();
                            onMoveProcess(category.id, process.id, 1);
                          }}
                        >
                          ↓
                        </button>
                        <button
                          type="button"
                          className="btn-danger-text"
                          title="Delete process"
                          onClick={(e) => {
                            e.stopPropagation();
                            onDeleteProcess(category.id, process.id);
                          }}
                        >
                          ×
                        </button>
                      </div>
                    </div>
                  ))}
                  <button type="button" className="add-process-btn" onClick={() => onAddProcess(category.id)}>
                    + Add process
                  </button>
                </div>
              )}
            </div>
          );
        })}
      </div>

      <button type="button" className="btn-secondary add-category-btn" onClick={onAddCategory}>
        + Add category
      </button>
    </aside>
  );
}
