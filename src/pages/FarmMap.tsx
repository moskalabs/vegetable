import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import type { Bed, PlantRecord } from '../store/types';
import { getBeds, getPlants, getGrowthStatus, daysSince } from '../store/storage';

const STATUS_CONFIG = {
  '새싹': { bg: '#d1fae5', border: '#6ee7b7', text: '#065f46', glow: false },
  '생육중': { bg: '#fef9c3', border: '#fde047', text: '#713f12', glow: false },
  '수확가능': { bg: '#bbf7d0', border: '#4ade80', text: '#14532d', glow: true },
} as const;

const CELLS_PER_BED = 8;

function cropEmoji(name: string): string {
  const map: [string, string][] = [
    ['토마토', '🍅'], ['상추', '🥬'], ['고추', '🌶'], ['오이', '🥒'],
    ['당근', '🥕'], ['마늘', '🧄'], ['배추', '🥦'], ['감자', '🥔'],
    ['고구마', '🍠'], ['옥수수', '🌽'], ['호박', '🎃'], ['수박', '🍉'],
    ['딸기', '🍓'], ['가지', '🍆'], ['콩', '🫘'], ['깻잎', '🍃'],
    ['시금치', '🥬'], ['파', '🌿'],
  ];
  for (const [k, v] of map) {
    if (name.includes(k)) return v;
  }
  return '🌱';
}

interface SelectedPlant {
  plant: PlantRecord;
  bed: Bed;
}

export default function FarmMap() {
  const [beds, setBeds] = useState<Bed[]>([]);
  const [allPlants, setAllPlants] = useState<PlantRecord[]>([]);
  const [selected, setSelected] = useState<SelectedPlant | null>(null);
  const navigate = useNavigate();

  useEffect(() => {
    setBeds(getBeds().sort((a, b) => a.number - b.number));
    setAllPlants(getPlants());
  }, []);

  const plantsByBed: Record<string, PlantRecord[]> = {};
  for (const b of beds) {
    plantsByBed[b.id] = allPlants.filter((p) => p.bedId === b.id);
  }

  if (beds.length === 0) {
    return (
      <div style={{ padding: '80px 20px', textAlign: 'center', color: '#9ca3af' }}>
        <div style={{ fontSize: 48, marginBottom: 12 }}>🗺</div>
        <p style={{ fontSize: 16, margin: '0 0 4px', color: '#374151' }}>이랑이 없어요</p>
        <p style={{ fontSize: 14, margin: 0 }}>이랑 탭에서 먼저 추가해주세요</p>
      </div>
    );
  }

  return (
    <div style={{ padding: '20px 16px 80px' }}>
      <div style={{ marginBottom: 16 }}>
        <h1 style={{ margin: 0, fontSize: 24, fontWeight: 700, color: '#15803d' }}>🗺 텃밭 지도</h1>
        <p style={{ margin: '4px 0 0', fontSize: 14, color: '#6b7280' }}>{beds.length}개 이랑</p>
      </div>

      {/* Legend */}
      <div style={{ display: 'flex', gap: 12, marginBottom: 20, flexWrap: 'wrap' }}>
        {(['새싹', '생육중', '수확가능'] as const).map((s) => (
          <div key={s} style={{ display: 'flex', alignItems: 'center', gap: 5 }}>
            <div style={{
              width: 14, height: 14, borderRadius: 4,
              background: STATUS_CONFIG[s].bg,
              border: `1.5px solid ${STATUS_CONFIG[s].border}`,
            }} />
            <span style={{ fontSize: 12, color: '#6b7280' }}>{s}</span>
          </div>
        ))}
        <div style={{ display: 'flex', alignItems: 'center', gap: 5 }}>
          <div style={{ width: 14, height: 14, borderRadius: 4, background: '#f3f4f6', border: '1.5px solid #e5e7eb' }} />
          <span style={{ fontSize: 12, color: '#6b7280' }}>빈 자리</span>
        </div>
      </div>

      {/* Bed strips */}
      <div style={{ display: 'flex', flexDirection: 'column', gap: 18 }}>
        {beds.map((bed) => {
          const plants = plantsByBed[bed.id] || [];
          const bedHeight = bed.width
            ? Math.min(100, Math.max(64, bed.width * 45))
            : 72;
          const totalCells = Math.max(CELLS_PER_BED, plants.length);

          return (
            <div key={bed.id}>
              {/* Bed header row */}
              <div style={{ display: 'flex', alignItems: 'center', gap: 8, marginBottom: 6 }}>
                <div style={{
                  background: '#16a34a',
                  color: '#fff',
                  borderRadius: 8,
                  padding: '3px 10px',
                  fontSize: 13,
                  fontWeight: 700,
                  flexShrink: 0,
                }}>
                  {bed.number}번
                </div>
                <span style={{ fontSize: 13, color: '#374151', fontWeight: 500 }}>{bed.label}</span>
                {bed.width && bed.length && (
                  <span style={{ fontSize: 12, color: '#9ca3af' }}>{bed.width}m × {bed.length}m</span>
                )}
                <div style={{ marginLeft: 'auto', fontSize: 12, color: '#9ca3af', flexShrink: 0 }}>
                  {plants.length}/{totalCells} 칸
                </div>
              </div>

              {/* Grid strip */}
              <div
                onClick={() => navigate(`/bed/${bed.id}`)}
                style={{
                  height: bedHeight,
                  borderRadius: 14,
                  overflow: 'hidden',
                  display: 'flex',
                  border: '1.5px solid #d1d5db',
                  boxShadow: '0 2px 8px rgba(0,0,0,0.07)',
                  cursor: 'pointer',
                  userSelect: 'none',
                }}
              >
                {Array.from({ length: totalCells }).map((_, i) => {
                  const plant = plants[i];

                  if (plant) {
                    const status = getGrowthStatus(plant);
                    const cfg = STATUS_CONFIG[status];
                    return (
                      <div
                        key={plant.id}
                        onClick={(e) => {
                          e.stopPropagation();
                          setSelected({ plant, bed });
                        }}
                        style={{
                          flex: 1,
                          background: cfg.bg,
                          borderRight: `1.5px solid ${cfg.border}`,
                          display: 'flex',
                          flexDirection: 'column',
                          alignItems: 'center',
                          justifyContent: 'center',
                          gap: 2,
                          cursor: 'pointer',
                          minWidth: 0,
                          outline: cfg.glow ? `2px solid ${cfg.border}` : 'none',
                          outlineOffset: -2,
                        }}
                      >
                        <span style={{ fontSize: 20, lineHeight: 1 }}>{cropEmoji(plant.cropName)}</span>
                        <span style={{
                          fontSize: 9,
                          fontWeight: 700,
                          color: cfg.text,
                          textAlign: 'center',
                          overflow: 'hidden',
                          textOverflow: 'ellipsis',
                          whiteSpace: 'nowrap',
                          width: '90%',
                        }}>
                          {plant.cropName.length > 4 ? plant.cropName.slice(0, 4) : plant.cropName}
                        </span>
                      </div>
                    );
                  }

                  return (
                    <div
                      key={`empty-${i}`}
                      style={{
                        flex: 1,
                        background: i % 2 === 0 ? '#f9fafb' : '#f3f4f6',
                        borderRight: '1px solid #e5e7eb',
                      }}
                    />
                  );
                })}
              </div>
            </div>
          );
        })}
      </div>

      {/* Plant detail bottom sheet */}
      {selected && (
        <div
          onClick={() => setSelected(null)}
          style={{
            position: 'fixed',
            inset: 0,
            background: 'rgba(0,0,0,0.45)',
            zIndex: 100,
            display: 'flex',
            alignItems: 'flex-end',
          }}
        >
          <div
            onClick={(e) => e.stopPropagation()}
            style={{
              width: '100%',
              maxWidth: 600,
              margin: '0 auto',
              background: '#fff',
              borderRadius: '20px 20px 0 0',
              padding: '16px 20px 40px',
              boxShadow: '0 -4px 24px rgba(0,0,0,0.14)',
            }}
          >
            <div style={{
              width: 36, height: 4, background: '#e5e7eb',
              borderRadius: 99, margin: '0 auto 18px',
            }} />

            <div style={{ display: 'flex', alignItems: 'center', gap: 12, marginBottom: 18 }}>
              <span style={{ fontSize: 40 }}>{cropEmoji(selected.plant.cropName)}</span>
              <div style={{ flex: 1 }}>
                <div style={{ fontSize: 20, fontWeight: 700, color: '#111827' }}>
                  {selected.plant.cropName}
                </div>
                <div style={{ fontSize: 13, color: '#16a34a', fontWeight: 500, marginTop: 2 }}>
                  {selected.bed.label}
                </div>
              </div>
              {(() => {
                const s = getGrowthStatus(selected.plant);
                const cfg = STATUS_CONFIG[s];
                return (
                  <span style={{
                    background: cfg.bg,
                    color: cfg.text,
                    border: `1.5px solid ${cfg.border}`,
                    borderRadius: 999,
                    padding: '5px 14px',
                    fontSize: 13,
                    fontWeight: 700,
                    flexShrink: 0,
                  }}>
                    {s}
                  </span>
                );
              })()}
            </div>

            <div style={{ display: 'flex', gap: 10, marginBottom: 14 }}>
              <div style={{
                flex: 1, background: '#f0fdf4', borderRadius: 12,
                padding: '12px 14px',
              }}>
                <div style={{ fontSize: 11, color: '#6b7280', marginBottom: 4 }}>경과일</div>
                <div style={{ fontSize: 24, fontWeight: 700, color: '#15803d' }}>
                  {daysSince(selected.plant.plantedAt)}<span style={{ fontSize: 13, fontWeight: 400 }}>일</span>
                </div>
              </div>
              {selected.plant.targetDays && (
                <div style={{
                  flex: 1, background: '#f9fafb', borderRadius: 12,
                  padding: '12px 14px',
                }}>
                  <div style={{ fontSize: 11, color: '#6b7280', marginBottom: 4 }}>수확 목표</div>
                  <div style={{ fontSize: 24, fontWeight: 700, color: '#374151' }}>
                    {selected.plant.targetDays}<span style={{ fontSize: 13, fontWeight: 400 }}>일</span>
                  </div>
                </div>
              )}
            </div>

            {selected.plant.targetDays && (
              <div style={{ marginBottom: 14 }}>
                <div style={{ height: 8, background: '#f3f4f6', borderRadius: 999, overflow: 'hidden' }}>
                  <div style={{
                    height: '100%',
                    width: `${Math.min(100, Math.round((daysSince(selected.plant.plantedAt) / selected.plant.targetDays) * 100))}%`,
                    background: '#4ade80',
                    borderRadius: 999,
                  }} />
                </div>
                <div style={{ fontSize: 11, color: '#9ca3af', marginTop: 3, textAlign: 'right' }}>
                  {Math.min(100, Math.round((daysSince(selected.plant.plantedAt) / selected.plant.targetDays) * 100))}%
                </div>
              </div>
            )}

            <div style={{ fontSize: 13, color: '#6b7280', marginBottom: selected.plant.notes ? 8 : 16 }}>
              심은 날짜: {new Date(selected.plant.plantedAt).toLocaleDateString('ko-KR', {
                year: 'numeric', month: 'long', day: 'numeric',
              })}
            </div>

            {selected.plant.notes && (
              <div style={{ fontSize: 13, color: '#6b7280', fontStyle: 'italic', marginBottom: 16 }}>
                {selected.plant.notes}
              </div>
            )}

            <button
              onClick={() => setSelected(null)}
              style={{
                width: '100%',
                background: '#16a34a',
                color: '#fff',
                border: 'none',
                borderRadius: 12,
                padding: '14px',
                fontSize: 16,
                fontWeight: 600,
                cursor: 'pointer',
                minHeight: 50,
              }}
            >
              닫기
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
