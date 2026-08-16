import type { LabSave } from "./lab-model";

const KEY = "nexus-avatar-lab-v1";

export function loadLab(): LabSave | null {
  if (typeof window === "undefined") return null;
  try {
    const raw = localStorage.getItem(KEY);
    if (!raw) return null;
    return JSON.parse(raw) as LabSave;
  } catch {
    return null;
  }
}

export function saveLab(data: LabSave) {
  if (typeof window === "undefined") return;
  localStorage.setItem(KEY, JSON.stringify(data));
}
