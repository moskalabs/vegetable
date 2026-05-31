export interface Bed {
  id: string;
  number: number;
  label: string;       // e.g. "1번 이랑"
  width?: number;      // meters
  length?: number;     // meters
  createdAt: string;   // ISO date
}

export interface PlantRecord {
  id: string;
  bedId: string;
  cropName: string;       // 작물명
  plantedAt: string;      // ISO date (심은 날짜)
  targetDays?: number;    // 수확 목표 일수
  quantity?: string;      // 수량/메모
  notes?: string;
  createdAt: string;
}

export type GrowthStatus = '새싹' | '생육중' | '수확가능';
