import { useRef, useState } from "react";
import type { Annotation } from "../types";

interface Props {
  imageUrl: string;
  annotations: Annotation[];
  onChange: (annotations: Annotation[]) => void;
}

interface DraftBox {
  startX: number;
  startY: number;
  x: number;
  y: number;
  width: number;
  height: number;
}

function clamp(value: number, min: number, max: number) {
  return Math.min(max, Math.max(min, value));
}

export default function AnnotationCanvas({ imageUrl, annotations, onChange }: Props) {
  const containerRef = useRef<HTMLDivElement>(null);
  const [draft, setDraft] = useState<DraftBox | null>(null);
  const [selectedId, setSelectedId] = useState<string | null>(null);

  function pointFromEvent(e: React.MouseEvent) {
    const rect = containerRef.current!.getBoundingClientRect();
    const x = clamp(((e.clientX - rect.left) / rect.width) * 100, 0, 100);
    const y = clamp(((e.clientY - rect.top) / rect.height) * 100, 0, 100);
    return { x, y };
  }

  function handleMouseDown(e: React.MouseEvent) {
    if ((e.target as HTMLElement).closest("[data-annotation]")) return;
    setSelectedId(null);
    const { x, y } = pointFromEvent(e);
    setDraft({ startX: x, startY: y, x, y, width: 0, height: 0 });
  }

  function handleMouseMove(e: React.MouseEvent) {
    if (!draft) return;
    const { x, y } = pointFromEvent(e);
    const nx = Math.min(x, draft.startX);
    const ny = Math.min(y, draft.startY);
    const width = Math.abs(x - draft.startX);
    const height = Math.abs(y - draft.startY);
    setDraft({ ...draft, x: nx, y: ny, width, height });
  }

  function handleMouseUp() {
    if (!draft) return;
    if (draft.width > 1.5 && draft.height > 1.5) {
      const newAnnotation: Annotation = {
        id: crypto.randomUUID(),
        x: draft.x,
        y: draft.y,
        width: draft.width,
        height: draft.height,
        label: "",
      };
      onChange([...annotations, newAnnotation]);
      setSelectedId(newAnnotation.id);
    }
    setDraft(null);
  }

  function updateLabel(id: string, label: string) {
    onChange(annotations.map((a) => (a.id === id ? { ...a, label } : a)));
  }

  function removeAnnotation(id: string) {
    onChange(annotations.filter((a) => a.id !== id));
    setSelectedId(null);
  }

  return (
    <div className="annotation-wrap">
      <div
        ref={containerRef}
        className="annotation-canvas"
        onMouseDown={handleMouseDown}
        onMouseMove={handleMouseMove}
        onMouseUp={handleMouseUp}
        onMouseLeave={() => setDraft(null)}
      >
        <img src={imageUrl} alt="Step screenshot" draggable={false} />
        {annotations.map((a) => (
          <div
            key={a.id}
            data-annotation
            className={`highlight-box ${selectedId === a.id ? "selected" : ""}`}
            style={{ left: `${a.x}%`, top: `${a.y}%`, width: `${a.width}%`, height: `${a.height}%` }}
            onClick={(e) => {
              e.stopPropagation();
              setSelectedId(a.id);
            }}
          >
            {a.label && <span className="highlight-box-label">{a.label}</span>}
          </div>
        ))}
        {draft && (
          <div
            className="highlight-box drafting"
            style={{ left: `${draft.x}%`, top: `${draft.y}%`, width: `${draft.width}%`, height: `${draft.height}%` }}
          />
        )}
      </div>
      <p className="annotation-hint">Click and drag on the screenshot to highlight the button/area to click.</p>
      {selectedId && (
        <div className="annotation-editor">
          <input
            type="text"
            placeholder={'Label (optional), e.g. "Click New Booking"'}
            value={annotations.find((a) => a.id === selectedId)?.label ?? ""}
            onChange={(e) => updateLabel(selectedId, e.target.value)}
          />
          <button type="button" className="btn-danger-text" onClick={() => removeAnnotation(selectedId)}>
            Remove highlight
          </button>
        </div>
      )}
    </div>
  );
}
