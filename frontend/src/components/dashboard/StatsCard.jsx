import { ArrowUpRight } from 'lucide-react';
import Skeleton from '../ui/Skeleton';

export default function StatsCard({ label, value, icon, color = 'var(--accent)', trend, loading = false, onClick }) {
  if (loading) {
    return (
      <div
        style={{
          background: 'var(--surface)',
          border: '1px solid var(--border)',
          borderRadius: '14px',
          padding: '18px',
          display: 'flex',
          flexDirection: 'column',
          gap: '14px',
        }}
      >
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
          <Skeleton width={80} height={14} />
          <Skeleton width={36} height={36} />
        </div>
        <Skeleton width={56} height={28} />
      </div>
    );
  }

  return (
    <div
      onClick={onClick}
      style={{
        position: 'relative',
        background: 'var(--surface)',
        border: '1px solid var(--border)',
        borderRadius: '14px',
        padding: '18px',
        display: 'flex',
        flexDirection: 'column',
        justifyContent: 'space-between',
        boxShadow: 'var(--shadow-xs)',
        transition: 'transform 0.18s ease, box-shadow 0.18s ease, border-color 0.18s ease',
        cursor: onClick ? 'pointer' : 'default',
        overflow: 'hidden',
      }}
      onMouseEnter={(e) => {
        if (onClick) {
          e.currentTarget.style.transform = 'translateY(-3px)';
          e.currentTarget.style.boxShadow = 'var(--shadow-md)';
          e.currentTarget.style.borderColor = color;
        }
      }}
      onMouseLeave={(e) => {
        if (onClick) {
          e.currentTarget.style.transform = 'translateY(0)';
          e.currentTarget.style.boxShadow = 'var(--shadow-xs)';
          e.currentTarget.style.borderColor = 'var(--border)';
        }
      }}
    >
      <div
        style={{
          position: 'absolute',
          top: 0,
          left: 0,
          right: 0,
          height: '3px',
          background: color,
          opacity: 0.85,
        }}
      />

      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: '8px' }}>
        <div
          style={{
            width: 36,
            height: 36,
            borderRadius: '10px',
            backgroundColor: `${color}15`,
            color: color,
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            flexShrink: 0,
          }}
        >
          {icon}
        </div>
        {onClick && (
          <ArrowUpRight size={15} style={{ color: 'var(--text-m)', opacity: 0.6 }} />
        )}
      </div>

      <div style={{ marginTop: '14px' }}>
        <div
          style={{
            fontSize: '28px',
            fontWeight: 700,
            color: 'var(--text-h)',
            lineHeight: 1.1,
            fontVariantNumeric: 'tabular-nums',
            letterSpacing: '-0.02em',
          }}
        >
          {value != null ? value : 0}
        </div>
        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginTop: '4px' }}>
          <span style={{ fontSize: '12.5px', fontWeight: 500, color: 'var(--text-m)' }}>
            {label}
          </span>
          {trend && (
            <span style={{ fontSize: '11px', fontWeight: 600, color }}>
              {trend}
            </span>
          )}
        </div>
      </div>
    </div>
  );
}
