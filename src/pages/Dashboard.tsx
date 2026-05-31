import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import type { PlantRecord, Bed } from '../store/types';
import { getBeds, getPlants, daysSince, getGrowthStatus } from '../store/storage';
import StatusBadge from '../components/StatusBadge';

export default function Dashboard() {
  const [plants, setPlants] = useState<PlantRecord[]>([]);
  const [beds, setBeds] = useState<Bed[]>([]);

  useEffect(() => {
    setPlants(getPlants());
    setBeds(getBeds());
  }, []);

  const bedMap = Object.fromEntries(beds.map((b) => [b.id, b]));

  // Sort by status priority: 수확가능 first, then 생육중, then 새싹
  const sortOrder = { '수확가능': 0, '생육중': 1, '새싹': 2 };
  const sorted = [...plants].sort((a, b) => {
    const sa = sortOrder[getGrowthStatus(a)];
    const sb = sortOrder[getGrowthStatus(b)];
    return sa !== sb ? sa - sb : daysSince(b.plantedAt) - daysSince(a.plantedAt);
  });

  return (
    <div style={{ padding: '20px 16px 80px' }}>
      <div style={{ marginBottom: 20 }}>
        <h1 style={{ margin: 0, fontSize: 24, fontWeight: 700, color: '#15803d' }}>
          🌿 작물 현황
        </h1>
        <p style={{ margin: '4px 0 0', fontSize: 14, color: '#6b7280' }}>
          총 {plants.length}개 파종 기록
        </p>
      </div>

      {plants.length === 0 ? (
        <div
          style={{
            textAlign: 'center',
            padding: '60px 20px',
            color: '#9ca3af',
          }}
        >
          <div style={{ fontSize: 48, marginBottom: 12 }}>🌱</div>
          <p style={{ fontSize: 16, marginBottom: 4 }}>아직 파종 기록이 없어요</p>
          <p style={{ fontSize: 14 }}>
            <Link to="/beds" style={{ color: '#16a34a' }}>이랑 추가</Link> 후{' '}
            <Link to="/plant" style={{ color: '#16a34a' }}>파종 등록</Link>을 해보세요
          </p>
        </div>
      ) : (
        <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
          {sorted.map((plant) => {
            const bed = bedMap[plant.bedId];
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
                  <div>
                    <div style={{ fontSize: 18, fontWeight: 700, color: '#111827' }}>
                      {plant.cropName}
                    </div>
                    {bed && (
                      <div style={{ fontSize: 13, color: '#6b7280', marginTop: 2 }}>
                        <Link
                          to={`/bed/${bed.id}`}
                          style={{ color: '#16a34a', textDecoration: 'none', fontWeight: 500 }}
                        >
                          {bed.label}
                        </Link>
                      </div>
                    )}
                  </div>
                  <StatusBadge status={status} />
                </div>

                <div style={{ display: 'flex', gap: 16 }}>
                  <div>
                    <div style={{ fontSize: 11, color: '#9ca3af', marginBottom: 2 }}>경과일</div>
                    <div style={{ fontSize: 20, fontWeight: 700, color: '#15803d' }}>
                      {days}<span style={{ fontSize: 12, fontWeight: 400 }}>일</span>
                    </div>
                  </div>
                  {plant.targetDays && (
                    <div>
                      <div style={{ fontSize: 11, color: '#9ca3af', marginBottom: 2 }}>수확 목표</div>
                      <div style={{ fontSize: 20, fontWeight: 700, color: '#374151' }}>
                        {plant.targetDays}<span style={{ fontSize: 12, fontWeight: 400 }}>일</span>
                      </div>
                    </div>
                  )}
                  <div>
                    <div style={{ fontSize: 11, color: '#9ca3af', marginBottom: 2 }}>심은 날짜</div>
                    <div style={{ fontSize: 14, fontWeight: 500, color: '#374151' }}>
                      {new Date(plant.plantedAt).toLocaleDateString('ko-KR', { month: 'short', day: 'numeric' })}
                    </div>
                  </div>
                </div>

                {plant.targetDays && (
                  <div style={{ marginTop: 10 }}>
                    <div
                      style={{
                        height: 6,
                        background: '#f3f4f6',
                        borderRadius: 999,
                        overflow: 'hidden',
                      }}
                    >
                      <div
                        style={{
                          height: '100%',
                          width: `${Math.min(100, Math.round((days / plant.targetDays) * 100))}%`,
                          background: status === '수확가능' ? '#4ade80' : status === '생육중' ? '#facc15' : '#86efac',
                          borderRadius: 999,
                          transition: 'width 0.3s',
                        }}
                      />
                    </div>
                    <div style={{ fontSize: 11, color: '#9ca3af', marginTop: 3, textAlign: 'right' }}>
                      {Math.min(100, Math.round((days / plant.targetDays) * 100))}%
                    </div>
                  </div>
                )}

                {plant.notes && (
                  <div style={{ marginTop: 8, fontSize: 13, color: '#6b7280', fontStyle: 'italic' }}>
                    {plant.notes}
                  </div>
                )}
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}
