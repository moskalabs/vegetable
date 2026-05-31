import type { GrowthStatus } from '../store/types';

const config: Record<GrowthStatus, { bg: string; color: string; dot: string }> = {
  '새싹':   { bg: '#dcfce7', color: '#15803d', dot: '#4ade80' },
  '생육중': { bg: '#fef9c3', color: '#a16207', dot: '#facc15' },
  '수확가능': { bg: '#fee2e2', color: '#b91c1c', dot: '#f87171' },
};

interface Props {
  status: GrowthStatus;
  size?: 'sm' | 'md';
}

export default function StatusBadge({ status, size = 'md' }: Props) {
  const c = config[status];
  const fontSize = size === 'sm' ? 11 : 13;
  const padding = size === 'sm' ? '2px 8px' : '4px 10px';

  return (
    <span
      style={{
        display: 'inline-flex',
        alignItems: 'center',
        gap: 5,
        background: c.bg,
        color: c.color,
        borderRadius: 999,
        fontSize,
        fontWeight: 600,
        padding,
        whiteSpace: 'nowrap',
      }}
    >
      <span
        style={{
          width: 7,
          height: 7,
          borderRadius: '50%',
          background: c.dot,
          display: 'inline-block',
          flexShrink: 0,
        }}
      />
      {status}
    </span>
  );
}
