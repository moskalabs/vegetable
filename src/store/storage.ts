import type { Bed, PlantRecord, GrowthStatus } from './types';

const BEDS_KEY = 'vegetable_beds';
const PLANTS_KEY = 'vegetable_plants';

// ── Beds ──────────────────────────────────────────────────────────────────────

export function getBeds(): Bed[] {
  try {
    const raw = localStorage.getItem(BEDS_KEY);
    return raw ? JSON.parse(raw) : [];
  } catch {
    return [];
  }
}

export function saveBed(bed: Bed): void {
  const beds = getBeds();
  const idx = beds.findIndex((b) => b.id === bed.id);
  if (idx >= 0) {
    beds[idx] = bed;
  } else {
    beds.push(bed);
  }
  localStorage.setItem(BEDS_KEY, JSON.stringify(beds));
}

export function deleteBed(id: string): void {
  const beds = getBeds().filter((b) => b.id !== id);
  localStorage.setItem(BEDS_KEY, JSON.stringify(beds));
  // Also remove plants in this bed
  const plants = getPlants().filter((p) => p.bedId !== id);
  localStorage.setItem(PLANTS_KEY, JSON.stringify(plants));
}

// ── Plant Records ─────────────────────────────────────────────────────────────

export function getPlants(): PlantRecord[] {
  try {
    const raw = localStorage.getItem(PLANTS_KEY);
    return raw ? JSON.parse(raw) : [];
  } catch {
    return [];
  }
}

export function getPlantsByBed(bedId: string): PlantRecord[] {
  return getPlants().filter((p) => p.bedId === bedId);
}

export function savePlant(plant: PlantRecord): void {
  const plants = getPlants();
  const idx = plants.findIndex((p) => p.id === plant.id);
  if (idx >= 0) {
    plants[idx] = plant;
  } else {
    plants.push(plant);
  }
  localStorage.setItem(PLANTS_KEY, JSON.stringify(plants));
}

export function deletePlant(id: string): void {
  const plants = getPlants().filter((p) => p.id !== id);
  localStorage.setItem(PLANTS_KEY, JSON.stringify(plants));
}

// ── Helpers ───────────────────────────────────────────────────────────────────

export function daysSince(dateStr: string): number {
  const planted = new Date(dateStr);
  const now = new Date();
  const diff = now.getTime() - planted.getTime();
  return Math.floor(diff / (1000 * 60 * 60 * 24));
}

export function getGrowthStatus(plant: PlantRecord): GrowthStatus {
  const days = daysSince(plant.plantedAt);
  if (days <= 7) return '새싹';
  if (!plant.targetDays || days < plant.targetDays * 0.85) return '생육중';
  return '수확가능';
}

export function generateId(): string {
  return Date.now().toString(36) + Math.random().toString(36).slice(2, 7);
}
