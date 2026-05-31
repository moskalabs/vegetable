import { useState, useEffect } from 'react';
import { useNavigate, useSearchParams } from 'react-router-dom';
import type { Bed } from '../store/types';
import { getBeds, savePlant, generateId } from '../store/storage';

const inputStyle: React.CSSProperties = {
  display: 'block',
  width: '100%',
  padding: '14px',
  fontSize: 16,
  border: '1.5px solid #d1fae5',
  borderRadius: 12,
  background: '#f9fafb',
  color: '#111827',
  outline: 'none',
};

const labelStyle: React.CSSProperties = {
  fontSize: 14,
  color: '#374151',
  fontWeight: 500,
  display: 'block',
  marginBottom: 6,
};

export default function Plant() {
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  const defaultBedId = searchParams.get('bedId') ?? '';

  const [beds, setBeds] = useState<Bed[]>([]);
  const [bedId, setBedId] = useState(defaultBedId);
  const [cropName, setCropName] = useState('');
  const [plantedAt, setPlantedAt] = useState(new Date().toISOString().slice(0, 10));
  const [targetDays, setTargetDays] = useState('');
  const [quantity, setQuantity] = useState('');
  const [notes, setNotes] = useState('');
  const [submitted, setSubmitted] = useState(false);

  useEffect(() => {
    const b = getBeds();
    setBeds(b);
    if (!defaultBedId && b.length > 0) setBedId(b[0].id);
  }, [defaultBedId]);

  function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (!bedId || !cropName || !plantedAt) return;

    savePlant({
      id: generateId(),
      bedId,
      cropName: cropName.trim(),
      plantedAt: new Date(plantedAt).toISOString(),
      targetDays: targetDays ? parseInt(targetDays) : undefined,
      quantity: quantity.trim() || undefined,
      notes: notes.trim() || undefined,
      createdAt: new Date().toISOString(),
    });

    setSubmitted(true);
    setTimeout(() => {
      navigate('/');
    }, 1200);
  }

  if (beds.length === 0) {
    return (
      <div style={{ padding: '20px 16px 80px', textAlign: 'center' }}>
        <div style={{ fontSize: 48, marginTop: 60, marginBottom: 12 }}>🪴</div>
        <p style={{ fontSize: 16, color: '#374151', marginBottom: 8 }}>이랑이 없어요</p>
        <p style={{ fontSize: 14, color: '#6b7280', marginBottom: 20 }}>먼저 이랑을 추가해야 파종을 등록할 수 있어요</p>
        <button
          onClick={() => navigate('/beds')}
          style={{
            background: '#16a34a',
            color: '#fff',
            border: 'none',
            borderRadius: 12,
            padding: '14px 28px',
            fontSize: 16,
            fontWeight: 600,
            cursor: 'pointer',
          }}
        >
          이랑 추가하러 가기
        </button>
      </div>
    );
  }

  if (submitted) {
    return (
      <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', minHeight: '60vh', padding: 20 }}>
        <div style={{ fontSize: 64, marginBottom: 16 }}>🌱</div>
        <p style={{ fontSize: 20, fontWeight: 700, color: '#15803d' }}>파종 등록 완료!</p>
        <p style={{ fontSize: 14, color: '#6b7280' }}>대시보드로 이동합니다...</p>
      </div>
    );
  }

  return (
    <div style={{ padding: '20px 16px 80px' }}>
      <h1 style={{ margin: '0 0 20px', fontSize: 24, fontWeight: 700, color: '#15803d' }}>✏️ 파종 등록</h1>

      <form onSubmit={handleSubmit}>
        <div
          style={{
            background: '#ffffff',
            borderRadius: 16,
            padding: 18,
            boxShadow: '0 1px 4px rgba(0,0,0,0.08)',
            border: '1px solid #e5e7eb',
            display: 'flex',
            flexDirection: 'column',
            gap: 16,
          }}
        >
          {/* 이랑 선택 */}
          <div>
            <label style={labelStyle}>이랑 선택 *</label>
            <select
              value={bedId}
              onChange={(e) => setBedId(e.target.value)}
              required
              style={{ ...inputStyle, cursor: 'pointer' }}
            >
              {beds.sort((a, b) => a.number - b.number).map((bed) => (
                <option key={bed.id} value={bed.id}>{bed.label}</option>
              ))}
            </select>
          </div>

          {/* 작물명 */}
          <div>
            <label style={labelStyle}>작물명 *</label>
            <input
              type="text"
              value={cropName}
              onChange={(e) => setCropName(e.target.value)}
              placeholder="예: 상추, 토마토, 고추..."
              required
              style={inputStyle}
            />
          </div>

          {/* 심은 날짜 */}
          <div>
            <label style={labelStyle}>심은 날짜 *</label>
            <input
              type="date"
              value={plantedAt}
              onChange={(e) => setPlantedAt(e.target.value)}
              required
              style={inputStyle}
            />
          </div>

          {/* 수확 목표 일수 */}
          <div>
            <label style={labelStyle}>수확 목표 일수 (선택)</label>
            <input
              type="number"
              value={targetDays}
              onChange={(e) => setTargetDays(e.target.value)}
              placeholder="예: 60 (약 60일 후 수확)"
              min={1}
              style={inputStyle}
            />
          </div>

          {/* 수량/메모 */}
          <div>
            <label style={labelStyle}>수량 (선택)</label>
            <input
              type="text"
              value={quantity}
              onChange={(e) => setQuantity(e.target.value)}
              placeholder="예: 20포기, 1줄"
              style={inputStyle}
            />
          </div>

          {/* 메모 */}
          <div>
            <label style={labelStyle}>메모 (선택)</label>
            <textarea
              value={notes}
              onChange={(e) => setNotes(e.target.value)}
              placeholder="특이사항, 품종 등..."
              rows={3}
              style={{
                ...inputStyle,
                resize: 'vertical',
                fontFamily: 'inherit',
                lineHeight: 1.5,
              }}
            />
          </div>

          <button
            type="submit"
            style={{
              background: '#16a34a',
              color: '#fff',
              border: 'none',
              borderRadius: 14,
              padding: '16px',
              fontSize: 17,
              fontWeight: 700,
              cursor: 'pointer',
              minHeight: 52,
              marginTop: 4,
            }}
          >
            파종 등록
          </button>
        </div>
      </form>
    </div>
  );
}
