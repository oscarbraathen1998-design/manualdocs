import { useRef, useState } from "react";
import type { Step, Annotation } from "../types";
import AnnotationCanvas from "./AnnotationCanvas";

interface Props {
  step: Step;
  index: number;
  total: number;
  onUpdate: (fields: Partial<Pick<Step, "title" | "instructions" | "annotations">>) => void;
  onDelete: () => void;
  onMove: (direction: -1 | 1) => void;
  onUploadImage: (file: File | Blob) => void;
  onDeleteImage: () => void;
}

export default function StepEditor({ step, index, total, onUpdate, onDelete, onMove, onUploadImage, onDeleteImage }: Props) {
  const [title, setTitle] = useState(step.title);
  const [instructions, setInstructions] = useState(step.instructions);
  const [dragActive, setDragActive] = useState(false);
  const fileInputRef = useRef<HTMLInputElement>(null);

  function saveTitle() {
    if (title !== step.title) onUpdate({ title });
  }

  function saveInstructions() {
    if (instructions !== step.instructions) onUpdate({ instructions });
  }

  function handleAnnotationsChange(annotations: Annotation[]) {
    onUpdate({ annotations });
  }

  function handlePaste(e: React.ClipboardEvent) {
    const items = e.clipboardData?.items;
    if (!items) return;
    for (const item of items) {
      if (item.type.startsWith("image/")) {
        const file = item.getAsFile();
        if (file) {
          e.preventDefault();
          onUploadImage(file);
        }
        return;
      }
    }
  }

  function handleDrop(e: React.DragEvent) {
    e.preventDefault();
    setDragActive(false);
    const file = e.dataTransfer.files?.[0];
    if (file && file.type.startsWith("image/")) onUploadImage(file);
  }

  return (
    <div className="step-card">
      <div className="step-card-header">
        <span className="step-badge">{index + 1}</span>
        <input
          className="step-title-input"
          placeholder={`Step ${index + 1} title`}
          value={title}
          onChange={(e) => setTitle(e.target.value)}
          onBlur={saveTitle}
        />
        <div className="step-card-actions">
          <button type="button" title="Move up" disabled={index === 0} onClick={() => onMove(-1)}>
            ↑
          </button>
          <button type="button" title="Move down" disabled={index === total - 1} onClick={() => onMove(1)}>
            ↓
          </button>
          <button type="button" className="btn-danger-text" title="Delete step" onClick={onDelete}>
            Delete
          </button>
        </div>
      </div>

      <textarea
        className="step-instructions-input"
        placeholder="What should the reader do in this step? (e.g. Click Bookings in the left sidebar, then click New Booking.)"
        value={instructions}
        onChange={(e) => setInstructions(e.target.value)}
        onBlur={saveInstructions}
        rows={3}
      />

      {step.image_path ? (
        <div className="step-image-block">
          <AnnotationCanvas imageUrl={step.image_path} annotations={step.annotations} onChange={handleAnnotationsChange} />
          <div className="step-image-actions">
            <button type="button" onClick={() => fileInputRef.current?.click()}>
              Replace image
            </button>
            <button type="button" className="btn-danger-text" onClick={onDeleteImage}>
              Remove image
            </button>
          </div>
        </div>
      ) : (
        <div
          className={`dropzone ${dragActive ? "active" : ""}`}
          tabIndex={0}
          onPaste={handlePaste}
          onDragOver={(e) => {
            e.preventDefault();
            setDragActive(true);
          }}
          onDragLeave={() => setDragActive(false)}
          onDrop={handleDrop}
          onClick={() => fileInputRef.current?.click()}
        >
          <p>
            <strong>Click to upload</strong>, drag a screenshot here, or click here and paste (Ctrl+V)
          </p>
        </div>
      )}
      <input
        ref={fileInputRef}
        type="file"
        accept="image/*"
        hidden
        onChange={(e) => {
          const file = e.target.files?.[0];
          if (file) onUploadImage(file);
          e.target.value = "";
        }}
      />
    </div>
  );
}
