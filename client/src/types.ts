export interface Annotation {
  id: string;
  x: number;
  y: number;
  width: number;
  height: number;
  label?: string;
}

export interface Category {
  id: string;
  name: string;
  description: string;
  position: number;
}

export interface Process {
  id: string;
  category_id: string;
  name: string;
  description: string;
  position: number;
}

export interface Step {
  id: string;
  process_id: string;
  position: number;
  title: string;
  instructions: string;
  image_path: string | null;
  annotations: Annotation[];
}

export interface ManualTree {
  categories: (Category & { processes: (Process & { steps: Step[] })[] })[];
}
