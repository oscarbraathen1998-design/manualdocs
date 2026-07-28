export interface Annotation {
  id: string;
  x: number; // percentage 0-100, top-left
  y: number; // percentage 0-100, top-left
  width: number; // percentage 0-100
  height: number; // percentage 0-100
  label?: string;
}

export interface Category {
  id: string;
  name: string;
  description: string;
  position: number;
  created_at: string;
  updated_at: string;
}

export interface Process {
  id: string;
  category_id: string;
  name: string;
  description: string;
  position: number;
  created_at: string;
  updated_at: string;
}

export interface Step {
  id: string;
  process_id: string;
  position: number;
  title: string;
  instructions: string;
  image_path: string | null;
  annotations: Annotation[];
  created_at: string;
  updated_at: string;
}

export interface StepRow extends Omit<Step, "annotations"> {
  annotations: string;
}

export interface ManualTree {
  categories: (Category & {
    processes: (Process & { steps: Step[] })[];
  })[];
}
