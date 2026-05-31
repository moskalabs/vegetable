import { useState, useEffect } from 'react';
import { useParams, Link, useNavigate } from 'react-router-dom';
import type { Bed, PlantRecord } from '../store/types';
import { getBeds, getPlantsByBed, deletePlant, daysSince, getGrowthStatus } from '../store/storage';
import StatusBadge from '../components/StatusBadge';

export default function BedDetail() {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const [bed, setBed] = useState<Bed | null>(null);
  const [plants, setPlants] = useState<PlantRecord[]>([]);

  const refresh = () => {
    const beds = getBeds();
    const found = beds.find((b) => b.id === id);
    if (!found) {
      navigate('/beds');
      return;
    }
    setBed(found);
    setPlants(getPlantsByBed(id!));
  };

  useEffect(() => { refresh(); }, [id]);

  function handleDeletePlant(plantId: string, cropName: string) {
    if (!window.confirm(`"${cropName}" 파종 기록을 삭제하시겠습니까?`)) return;
    deletePlant(plantId);
    refresh();
  }

  if (!bed) return null;

  return (
    <div style={{ padding: '20px 16px 80px' }}>
      {/* Header */}
      <div style={{ display: 'flex', alignItems: 'center', gap: 12, marginBottom: 20 }}>
        <button
          onClick={() => navigate('/beds')}
          style={{
            background: '#f0fdf4',
            border: '1px solid #bbf7d0',
            borderRadius: 10,
            padding: '8px 12px',
            fontSize: 18,
            cursor: 'pointer',
            color: '#15803d',
            minHeight: 44,
            minWidth: 44,
          }}
        >
          ←
        </button>
        <div>
          <h1 style={{ margin: 0, fontSize: 24, fontWeight: 700, color: '#15803d' }}>{bed.label}</h1>
          {bed.width && bed.length && (
            <p style={{ margin: '2px 0 0', fontSize: 13, color: '#6b7280' }}>
              {bed.width}m × {bed.length}m
            </p>
          )}
        </div>
      </div>

      {/* 파종 등록 shortcut */}
      <Link
        to={`/plant?bedId=${bed.id}`}
        style={{
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          gap: 8,
          background: '#16a34a',
          color: '#fff',
          borderRadius: 14,
          padding: '14px',
          fontSize: 15,
          fontWeight: 600,
          textDecoration: 'none',
          marginBottom: 20,
          minHeight: 50,
        }}
      >
        + 이 이랑에 파종 등록
      </Link>

      {/* Plant list */}
      {plants.length === 0 ? (
        <div style={{ textAlign: 'center', padding: '40px 20px', color: '#9ca3af' }}>
          <div style={{ fontSize: 40, marginBottom: 10 }}>🌱</div>
          <p style={{ fontSize: 15 }}>심겨진 작물이 없어요</p>
        </div>
      ) : (
        <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
          <p style={{ margin: '0 0 4px', fontSize: 14, color: '#6b7280', fontWeight: 500 }}>
            작물 {plants.length}종
          </p>
          {plants.map((plant) => {
            const days = daysSince(plant.plantedAt);
            const status = getGrowthStatus(plant);

            return (
              <div
                key={plant.id}
                style={{
                  background: '#ffffff',
                  borderRadius: 16,
                  padding: '16px',
                  boxShadow: '0 1px 3px rgba(0,0,0,0.08)',
                  border: status === '수확가능' ? '2px solid #4ade80' : '1px solid #e5e7eb',
                }}
              >
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: 10 }}>
                  <div style={{ fontSize: 18, fontWeight: 700, color: '#111827' }}>{plant.cropName}</div>
                  <StatusBadge status={status} />
                </div>

                <div style={{ display: 'flex', gap: 16, marginBottom: 8 }}>
                  <div>
                    <div style={{ fontSize: 11, color: '#9ca3af', marginBottom: 2 }}>경과일</div>
                    <div style={{ fontSize: 18, fontWeight: 700, color: '#15803d' }}>
                      {days}<span style={{ fontSize: 12, fontWeight: 400 }}>일</span>
                    </div>
                  </div>
                  {plant.targetDays && (
                    <div>
                      <div style={{ fontSize: 11, color: '#9ca3af', marginBottom: 2 }}>수확 목표</div>
                      <div style={{ fontSize: 18, fontWeight: 700, color: '#374151' }}>
                        {plant.targetDays}<span style={{ fontSize: 12, fontWeight: 400 }}>일</span>
                      </div>
                    </div>
                  )}
                  {plant.quantity && (
                    <div>
                      <div style={{ fontSize: 11, color: '#9ca3af', marginBottom: 2 }}>수량</div>
                      <div style={{ fontSize: 14, fontWeight: 500, color: '#374151' }}>{plant.quantity}</div>
                    </div>
                  )}
                  <div>
                    <div style={{ fontSize: 11, color: '#9ca3af', marginBottom: 2 }}>심은 날짜</div>
                    <div style={{ fontSize: 13, fontWeight: 500, color: '#374151' }}>
                      {new Date(plant.plantedAt).toLocaleDateString('ko-KR', { year: 'numeric', month: 'short', day: 'numeric' })}
                    </div>
                  </div>
                </div>

                {plant.targetDays && (
                  <div style={{ marginBottom: 8 }}>
                    <div style={{ height: 6, background: '#f3f4f6', borderRadius: 999, overflow: 'hidden' }}>
                      <div
                        style={{
                          height: '100%',
                          width: `${Math.min(100, Math.round((days / plant.targetDays) * 100))}%`,
                          background: status === '수확가능' ? '#4ade80' : status === '생육중' ? '#facc15' : '#86efac',
                          borderRadius: 999,
                        }}
                      />
                    </div>
                  </div>
                )}

                {plant.notes && (
                  <div style={{ fontSize: 13, color: '#6b7280', fontStyle: 'italic', marginBottom: 10 }}>
                    {plant.notes}
                  </div>
                )}

                <button
                  onClick={() => handleDeletePlant(plant.id, plant.cropName)}
                  style={{
                    background: '#fff',
                    color: '#ef4444',
                    border: '1px solid #fecaca',
                    borderRadius: 8,
                    padding: '7px 14px',
                    fontSize: 13,
                    cursor: 'pointer',
                    minHeight: 36,
                  }}
                >
                  삭제
                </button>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}
