import { useState } from "react";
import type { Process, Step } from "../types";
import StepEditor from "./StepEditor";

interface Props {
  process: Process & { steps: Step[] };
  onUpdateProcess: (fields: Partial<Pick<Process, "name" | "description">>) => void;
  onAddStep: () => void;
  onUpdateStep: (stepId: string, fields: Partial<Pick<Step, "title" | "instructions" | "annotations">>) => void;
  onDeleteStep: (stepId: string) => void;
  onMoveStep: (stepId: string, direction: -1 | 1) => void;
  onUploadStepImage: (stepId: string, file: File | Blob) => void;
  onDeleteStepImage: (stepId: string) => void;
  onExport: () => void;
}

export default function ProcessView({
  process,
  onUpdateProcess,
  onAddStep,
  onUpdateStep,
  onDeleteStep,
  onMoveStep,
  onUploadStepImage,
  onDeleteStepImage,
  onExport,
}: Props) {
  const [name, setName] = useState(process.name);
  const [description, setDescription] = useState(process.description);

  return (
    <div className="process-view">
      <div className="process-view-header">
        <input
          className="process-name-input"
          value={name}
          onChange={(e) => setName(e.target.value)}
          onBlur={() => name !== process.name && onUpdateProcess({ name })}
        />
        <button type="button" className="btn-primary" onClick={onExport}>
          Export process to PDF
        </button>
      </div>
      <textarea
        className="process-description-input"
        placeholder="Short description of this process (optional)"
        value={description}
        onChange={(e) => setDescription(e.target.value)}
        onBlur={() => description !== process.description && onUpdateProcess({ description })}
        rows={2}
      />

      <div className="step-list">
        {process.steps.length === 0 && <p className="empty-state">No steps yet. Add the first one below.</p>}
        {process.steps.map((step, index) => (
          <StepEditor
            key={step.id}
            step={step}
            index={index}
            total={process.steps.length}
            onUpdate={(fields) => onUpdateStep(step.id, fields)}
            onDelete={() => onDeleteStep(step.id)}
            onMove={(direction) => onMoveStep(step.id, direction)}
            onUploadImage={(file) => onUploadStepImage(step.id, file)}
            onDeleteImage={() => onDeleteStepImage(step.id)}
          />
        ))}
      </div>

      <button type="button" className="btn-secondary add-step-btn" onClick={onAddStep}>
        + Add step
      </button>
    </div>
  );
}
