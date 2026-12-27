export const NOTEBOOK_KEY = "weedvision-farm-notebook-v1";
export const SEASONS = ["kharif", "rabi", "zaid", "other"] as const;
export const STAGES = ["planned", "growing", "harvested"] as const;
export type Season = typeof SEASONS[number];
export type Stage = typeof STAGES[number];
export interface Crop {
  id: string;
  name: string;
  area: number;
  sowingDate: string;
  season: Season;
  stage: Stage;
  soilPH: number | null;
  notes: string;
}
export interface FarmTask { id: string; cropId: string; title: string; date: string; done: boolean }
export interface Notebook { version: 1; crops: Crop[]; tasks: FarmTask[] }
export const emptyNotebook = (): Notebook => ({ version: 1, crops: [], tasks: [] });

export const todayLocal = (date = new Date()) =>
  [date.getFullYear(), String(date.getMonth() + 1).padStart(2, "0"), String(date.getDate()).padStart(2, "0")].join("-");
export function validDate(value: unknown): value is string {
  if (typeof value !== "string" || !/^\d{4}-\d{2}-\d{2}$/.test(value)) return false;
  const d = new Date(value + "T12:00:00");
  return Number.isFinite(d.getTime()) && todayLocal(d) === value;
}
export function validCrop(c: Partial<Crop>): c is Crop {
  return typeof c.id === "string" && Boolean(c.id) &&
    typeof c.name === "string" && c.name.trim().length > 0 && c.name.length <= 80 &&
    typeof c.area === "number" && Number.isFinite(c.area) && c.area > 0 &&
    validDate(c.sowingDate) && SEASONS.includes(c.season!) && STAGES.includes(c.stage!) &&
    (c.soilPH === null || (typeof c.soilPH === "number" && Number.isFinite(c.soilPH) && c.soilPH >= 0 && c.soilPH <= 14)) &&
    typeof c.notes === "string" && c.notes.length <= 300;
}
export function validTask(t: Partial<FarmTask>): t is FarmTask {
  return typeof t.id === "string" && Boolean(t.id) && typeof t.cropId === "string" &&
    typeof t.title === "string" && t.title.trim().length > 0 && t.title.length <= 100 &&
    validDate(t.date) && typeof t.done === "boolean";
}
export function readNotebook(raw: string | null): Notebook {
  if (raw === null) return emptyNotebook();
  const data = JSON.parse(raw) as Notebook;
  if (data?.version !== 1 || !Array.isArray(data.crops) || !Array.isArray(data.tasks) ||
    !data.crops.every(c => c && validCrop(c)) || !data.tasks.every(t => t && validTask(t))) {
    throw new Error("Invalid notebook data");
  }
  if (new Set(data.crops.map(c => c.id)).size !== data.crops.length ||
    new Set(data.tasks.map(t => t.id)).size !== data.tasks.length ||
    data.tasks.some(t => !data.crops.some(c => c.id === t.cropId))) throw new Error("Invalid notebook references");
  return data;
}
export function taskStatus(task: FarmTask, today = todayLocal()): "done" | "overdue" | "today" | "upcoming" {
  if (task.done) return "done";
  return task.date < today ? "overdue" : task.date === today ? "today" : "upcoming";
}
export function removeCrop(notebook: Notebook, cropId: string): Notebook {
  return { ...notebook, crops: notebook.crops.filter(c => c.id !== cropId), tasks: notebook.tasks.filter(t => t.cropId !== cropId) };
}
export function sortTasks(tasks: FarmTask[]): FarmTask[] {
  return [...tasks].sort((a, b) => Number(a.done) - Number(b.done) || a.date.localeCompare(b.date));
}
