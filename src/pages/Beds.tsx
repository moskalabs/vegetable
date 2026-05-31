import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import type { Bed } from '../store/types';
import { getBeds, saveBed, deleteBed, generateId, getPlantsByBed } from '../store/storage';

const inputStyle: React.CSSProperties = {
  display: 'block',
  width: '100%',
  padding: '12px 14px',
  fontSize: 16,
  border: '1.5px solid #d1fae5',
  borderRadius: 12,
  background: '#f9fafb',
  color: '#111827',
  outline: 'none',
};

export default function Beds() {
  const [beds, setBeds] = useState<Bed[]>([]);
  const [showForm, setShowForm] = useState(false);
  const [number, setNumber] = useState('');
  const [width, setWidth] = useState('');
  const [length, setLength] = useState('');

  const refresh = () => setBeds(getBeds());

  useEffect(() => { refresh(); }, []);

  function handleAdd(e: React.FormEvent) {
    e.preventDefault();
    const num = parseInt(number);
    if (!num || isNaN(num)) return;

    const bed: Bed = {
      id: generateId(),
      number: num,
      label: `${num}번 이랑`,
      width: width ? parseFloat(width) : undefined,
      length: length ? parseFloat(length) : undefined,
      createdAt: new Date().toISOString(),
    };
    saveBed(bed);
    setNumber('');
    setWidth('');
    setLength('');
    setShowForm(false);
    refresh();
  }

  function handleDelete(id: string, label: string) {
    const plants = getPlantsByBed(id);
    const msg = plants.length > 0
      ? `"${label}"과 심겨진 작물 ${plants.length}개도 함께 삭제됩니다. 계속하시겠습니까?`
      : `"${label}"을 삭제하시겠습니까?`;
    if (!window.confirm(msg)) return;
    deleteBed(id);
    refresh();
  }

  return (
    <div style={{ padding: '20px 16px 80px' }}>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 20 }}>
        <div>
          <h1 style={{ margin: 0, fontSize: 24, fontWeight: 700, color: '#15803d' }}>🪴 이랑 관리</h1>
          <p style={{ margin: '4px 0 0', fontSize: 14, color: '#6b7280' }}>총 {beds.length}개 이랑</p>
        </div>
        <button
          onClick={() => setShowForm(!showForm)}
          style={{
            background: '#16a34a',
            color: '#fff',
            border: 'none',
            borderRadius: 12,
            padding: '12px 18px',
            fontSize: 15,
            fontWeight: 600,
            cursor: 'pointer',
            minHeight: 44,
          }}
        >
          + 추가
        </button>
      </div>

      {showForm && (
        <form
          onSubmit={handleAdd}
          style={{
            background: '#ffffff',
            borderRadius: 16,
            padding: 18,
            marginBottom: 20,
            border: '2px solid #4ade80',
            boxShadow: '0 2px 8px rgba(0,0,0,0.08)',
          }}
        >
          <h2 style={{ margin: '0 0 14px', fontSize: 16, fontWeight: 600, color: '#15803d' }}>새 이랑 추가</h2>

          <div style={{ marginBottom: 12 }}>
            <label style={{ fontSize: 13, color: '#6b7280', display: 'block', marginBottom: 6 }}>이랑 번호 *</label>
            <input
              type="number"
              value={number}
              onChange={(e) => setNumber(e.target.value)}
              placeholder="예: 1"
              required
              min={1}
              style={inputStyle}
            />
          </div>

          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 10, marginBottom: 14 }}>
            <div>
              <label style={{ fontSize: 13, color: '#6b7280', display: 'block', marginBottom: 6 }}>폭 (m)</label>
              <input
                type="number"
                value={width}
                onChange={(e) => setWidth(e.target.value)}
                placeholder="예: 1.2"
                step="0.1"
                min={0}
                style={inputStyle}
              />
            </div>
            <div>
              <label style={{ fontSize: 13, color: '#6b7280', display: 'block', marginBottom: 6 }}>길이 (m)</label>
              <input
                type="number"
                value={length}
                onChange={(e) => setLength(e.target.value)}
                placeholder="예: 10"
                step="0.1"
                min={0}
                style={inputStyle}
              />
            </div>
          </div>

          <div style={{ display: 'flex', gap: 10 }}>
            <button
              type="button"
              onClick={() => setShowForm(false)}
              style={{
                flex: 1,
                background: '#f3f4f6',
                color: '#374151',
                border: 'none',
                borderRadius: 12,
                padding: '14px',
                fontSize: 15,
                fontWeight: 600,
                cursor: 'pointer',
                minHeight: 48,
              }}
            >
              취소
            </button>
            <button
              type="submit"
              style={{
                flex: 1,
                background: '#16a34a',
                color: '#fff',
                border: 'none',
                borderRadius: 12,
                padding: '14px',
                fontSize: 15,
                fontWeight: 600,
                cursor: 'pointer',
                minHeight: 48,
              }}
            >
              추가
            </button>
          </div>
        </form>
      )}

      {beds.length === 0 ? (
        <div style={{ textAlign: 'center', padding: '60px 20px', color: '#9ca3af' }}>
          <div style={{ fontSize: 48, marginBottom: 12 }}>🪴</div>
          <p style={{ fontSize: 16 }}>아직 이랑이 없어요</p>
          <p style={{ fontSize: 14 }}>위의 + 추가 버튼을 눌러 첫 이랑을 만들어보세요</p>
        </div>
      ) : (
        <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
          {beds
            .sort((a, b) => a.number - b.number)
            .map((bed) => {
              const plantCount = getPlantsByBed(bed.id).length;
              return (
                <div
                  key={bed.id}
                  style={{
                    background: '#ffffff',
                    borderRadius: 16,
                    padding: '16px',
                    boxShadow: '0 1px 3px rgba(0,0,0,0.08)',
                    border: '1px solid #e5e7eb',
                    display: 'flex',
                    alignItems: 'center',
                    gap: 12,
                  }}
                >
                  <div
                    style={{
                      width: 48,
                      height: 48,
                      background: '#dcfce7',
                      borderRadius: 12,
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'center',
                      fontSize: 20,
                      fontWeight: 700,
                      color: '#15803d',
                      flexShrink: 0,
                    }}
                  >
                    {bed.number}
                  </div>
                  <div style={{ flex: 1, minWidth: 0 }}>
                    <Link
                      to={`/bed/${bed.id}`}
                      style={{ textDecoration: 'none', color: 'inherit' }}
                    >
                      <div style={{ fontSize: 16, fontWeight: 600, color: '#111827' }}>{bed.label}</div>
                    </Link>
                    <div style={{ fontSize: 13, color: '#6b7280', marginTop: 2 }}>
                      {bed.width && bed.length
                        ? `${bed.width}m × ${bed.length}m · `
                        : ''}
                      {plantCount > 0 ? `작물 ${plantCount}종` : '비어있음'}
                    </div>
                  </div>
                  <div style={{ display: 'flex', gap: 8 }}>
                    <Link
                      to={`/bed/${bed.id}`}
                      style={{
                        background: '#f0fdf4',
                        color: '#16a34a',
                        border: '1px solid #bbf7d0',
                        borderRadius: 8,
                        padding: '8px 14px',
                        fontSize: 13,
                        fontWeight: 500,
                        textDecoration: 'none',
                        minHeight: 36,
                        display: 'flex',
                        alignItems: 'center',
                      }}
                    >
                      보기
                    </Link>
                    <button
                      onClick={() => handleDelete(bed.id, bed.label)}
                      style={{
                        background: '#fff',
                        color: '#ef4444',
                        border: '1px solid #fecaca',
                        borderRadius: 8,
                        padding: '8px 12px',
                        fontSize: 13,
                        cursor: 'pointer',
                        minHeight: 36,
                      }}
                    >
                      삭제
                    </button>
                  </div>
                </div>
              );
            })}
        </div>
      )}
    </div>
  );
}
