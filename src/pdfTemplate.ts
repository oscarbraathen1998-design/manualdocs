import { Category, Process, Step } from "./types";

export interface ExportCategory extends Category {
  processes: (Process & { steps: Step[] })[];
}

const escapeHtml = (value: string) =>
  value
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;");

const textToHtml = (value: string) =>
  escapeHtml(value ?? "")
    .split(/\n{2,}/)
    .map((para) => `<p>${para.replace(/\n/g, "<br/>")}</p>`)
    .join("");

function renderStep(step: Step, index: number): string {
  const annotationsHtml = (step.annotations ?? [])
    .map(
      (a) => `
      <div class="highlight" style="left:${a.x}%; top:${a.y}%; width:${a.width}%; height:${a.height}%;">
        ${a.label ? `<span class="highlight-label">${escapeHtml(a.label)}</span>` : ""}
      </div>`
    )
    .join("");

  const imageHtml = step.image_path
    ? `<div class="step-image-wrap">
         <img src="${escapeHtml(step.image_path)}" class="step-image" />
         ${annotationsHtml}
       </div>`
    : "";

  return `
    <section class="step">
      <div class="step-header">
        <span class="step-number">${index + 1}</span>
        <h3 class="step-title">${escapeHtml(step.title || `Step ${index + 1}`)}</h3>
      </div>
      ${step.instructions ? `<div class="step-instructions">${textToHtml(step.instructions)}</div>` : ""}
      ${imageHtml}
    </section>`;
}

function renderProcess(process: Process & { steps: Step[] }, categoryName: string): string {
  const stepsHtml = process.steps.map((step, i) => renderStep(step, i)).join("");

  return `
    <article class="process" id="process-${process.id}">
      <div class="process-eyebrow">${escapeHtml(categoryName)}</div>
      <h2 class="process-title">${escapeHtml(process.name)}</h2>
      ${process.description ? `<div class="process-description">${textToHtml(process.description)}</div>` : ""}
      ${stepsHtml || '<p class="empty-note">No steps added yet.</p>'}
    </article>`;
}

export function renderManualHtml(params: {
  title: string;
  subtitle?: string;
  categories: ExportCategory[];
  generatedAt: string;
}): string {
  const { title, subtitle, categories, generatedAt } = params;

  const tocHtml = categories
    .map((category) => {
      const processItems = category.processes
        .map((p) => `<li class="toc-process"><span>${escapeHtml(p.name)}</span></li>`)
        .join("");
      return `<li class="toc-category"><span>${escapeHtml(category.name)}</span><ul>${processItems}</ul></li>`;
    })
    .join("");

  const bodyHtml = categories
    .map((category) => {
      const processesHtml = category.processes.map((p) => renderProcess(p, category.name)).join("");
      return `
        <section class="category" id="category-${category.id}">
          <div class="category-divider">
            <div class="category-divider-label">Category</div>
            <h1 class="category-title">${escapeHtml(category.name)}</h1>
            ${category.description ? `<p class="category-description">${escapeHtml(category.description)}</p>` : ""}
          </div>
          ${processesHtml}
        </section>`;
    })
    .join("");

  return `<!doctype html>
<html>
<head>
<meta charset="utf-8" />
<title>${escapeHtml(title)}</title>
<style>
  @page { size: A4; margin: 20mm 18mm 22mm 18mm; }
  * { box-sizing: border-box; }
  body {
    font-family: "Helvetica Neue", Arial, sans-serif;
    color: #1a1f2b;
    font-size: 11pt;
    line-height: 1.55;
    margin: 0;
  }
  .cover {
    height: 247mm;
    display: flex;
    flex-direction: column;
    justify-content: center;
    page-break-after: always;
  }
  .cover-eyebrow {
    text-transform: uppercase;
    letter-spacing: 0.14em;
    font-size: 10pt;
    color: #6b7280;
    margin-bottom: 12px;
    font-weight: 600;
  }
  .cover-title {
    font-size: 34pt;
    font-weight: 700;
    margin: 0 0 10px 0;
    color: #10151f;
  }
  .cover-subtitle {
    font-size: 13pt;
    color: #4b5563;
    margin: 0 0 40px 0;
  }
  .cover-meta {
    border-top: 1px solid #e2e5ea;
    padding-top: 16px;
    font-size: 9.5pt;
    color: #6b7280;
  }
  .toc {
    page-break-after: always;
  }
  .toc h2 {
    font-size: 18pt;
    margin-bottom: 18px;
    color: #10151f;
  }
  .toc ul { list-style: none; margin: 0; padding: 0; }
  .toc-category {
    font-weight: 700;
    font-size: 12pt;
    margin-top: 16px;
    color: #10151f;
  }
  .toc-category > ul {
    margin-top: 6px;
    padding-left: 18px;
  }
  .toc-process {
    font-weight: 400;
    font-size: 10.5pt;
    color: #374151;
    padding: 3px 0;
  }
  .toc-process::before {
    content: "\\2013";
    margin-right: 8px;
    color: #9ca3af;
  }
  .category { page-break-before: always; }
  .category:first-of-type { page-break-before: auto; }
  .category-divider {
    margin-bottom: 18px;
  }
  .category-divider-label {
    text-transform: uppercase;
    letter-spacing: 0.12em;
    font-size: 9pt;
    color: #2563eb;
    font-weight: 700;
    margin-bottom: 6px;
  }
  .category-title {
    font-size: 22pt;
    margin: 0 0 6px 0;
    color: #10151f;
    border-bottom: 3px solid #2563eb;
    padding-bottom: 10px;
  }
  .category-description {
    color: #4b5563;
    font-size: 10.5pt;
    margin-top: 8px;
  }
  .process {
    margin-top: 26px;
    page-break-inside: avoid;
  }
  .process-eyebrow {
    font-size: 9pt;
    color: #9ca3af;
    text-transform: uppercase;
    letter-spacing: 0.08em;
    font-weight: 600;
  }
  .process-title {
    font-size: 16pt;
    margin: 2px 0 8px 0;
    color: #10151f;
  }
  .process-description {
    color: #4b5563;
    font-size: 10.5pt;
    margin-bottom: 10px;
  }
  .step {
    border: 1px solid #e5e7eb;
    border-radius: 10px;
    padding: 14px 16px;
    margin-top: 12px;
    page-break-inside: avoid;
    background: #fafbfc;
  }
  .step-header {
    display: flex;
    align-items: center;
    gap: 10px;
    margin-bottom: 6px;
  }
  .step-number {
    background: #2563eb;
    color: white;
    font-weight: 700;
    font-size: 10pt;
    width: 22px;
    height: 22px;
    border-radius: 50%;
    display: flex;
    align-items: center;
    justify-content: center;
    flex-shrink: 0;
  }
  .step-title {
    font-size: 12pt;
    margin: 0;
    color: #10151f;
  }
  .step-instructions {
    font-size: 10.5pt;
    color: #1f2937;
    margin-bottom: 10px;
  }
  .step-instructions p { margin: 0 0 6px 0; }
  .step-image-wrap {
    position: relative;
    display: inline-block;
    max-width: 100%;
    border: 1px solid #d1d5db;
    border-radius: 8px;
    overflow: hidden;
    background: white;
  }
  .step-image {
    display: block;
    max-width: 100%;
    max-height: 300px;
  }
  .highlight {
    position: absolute;
    border: 3px solid #ef4444;
    border-radius: 4px;
    box-shadow: 0 0 0 2px rgba(239,68,68,0.25);
    pointer-events: none;
  }
  .highlight-label {
    position: absolute;
    top: -22px;
    left: 0;
    background: #ef4444;
    color: white;
    font-size: 8pt;
    font-weight: 700;
    padding: 2px 6px;
    border-radius: 4px;
    white-space: nowrap;
  }
  .empty-note {
    color: #9ca3af;
    font-style: italic;
    font-size: 10pt;
  }
  .print-toolbar {
    position: sticky;
    top: 0;
    z-index: 10;
    display: flex;
    align-items: center;
    justify-content: space-between;
    background: #10151f;
    color: white;
    padding: 12px 20px;
    font-family: "Helvetica Neue", Arial, sans-serif;
  }
  .print-toolbar button {
    background: #2563eb;
    color: white;
    border: none;
    padding: 8px 16px;
    border-radius: 6px;
    font-size: 13px;
    font-weight: 600;
    cursor: pointer;
  }
  .print-toolbar button:hover {
    background: #1d4ed8;
  }
  .print-toolbar span {
    font-size: 13px;
    color: #cbd5e1;
  }
  @media print {
    .print-toolbar { display: none; }
  }
  @media screen {
    body { background: #e5e7eb; }
    .page-inner {
      max-width: 840px;
      margin: 24px auto 60px;
      background: white;
      padding: 40px;
      box-shadow: 0 1px 4px rgba(0,0,0,0.15);
      border-radius: 6px;
    }
  }
</style>
</head>
<body>
  <div class="print-toolbar">
    <span>Ready to save this as a PDF?</span>
    <button onclick="window.print()">Print / Save as PDF</button>
  </div>
  <div class="page-inner">
    <div class="cover">
      <div class="cover-eyebrow">Process Manual</div>
      <h1 class="cover-title">${escapeHtml(title)}</h1>
      ${subtitle ? `<p class="cover-subtitle">${escapeHtml(subtitle)}</p>` : ""}
      <div class="cover-meta">Generated ${escapeHtml(generatedAt)}</div>
    </div>
    <div class="toc">
      <h2>Contents</h2>
      <ul>${tocHtml}</ul>
    </div>
    ${bodyHtml}
  </div>
</body>
</html>`;
}
