'use client';

export default function TarotCard({ card, revealed, selected, onClick, disabled }) {
  return (
    <button
      type="button"
      onClick={onClick}
      disabled={disabled || revealed}
      style={{
        width: '100%',
        aspectRatio: '2 / 3.2',
        border: selected
          ? '2px solid var(--accent-2)'
          : '1px solid var(--border)',
        borderRadius: 14,
        padding: 0,
        cursor: disabled || revealed ? 'default' : 'pointer',
        background: revealed
          ? 'linear-gradient(160deg, #1c1c30, #12121f)'
          : 'linear-gradient(160deg, #2a2a45, #16162a)',
        display: 'flex',
        flexDirection: 'column',
        alignItems: 'center',
        justifyContent: 'center',
        gap: 8,
        transition: 'transform 0.35s ease, box-shadow 0.3s ease, border-color 0.2s',
        transform: revealed ? 'rotateY(0deg)' : 'rotateY(0deg)',
        boxShadow: selected
          ? '0 0 26px rgba(212, 176, 106, 0.45)'
          : '0 6px 18px rgba(0,0,0,0.35)',
        position: 'relative',
        overflow: 'hidden',
      }}
      aria-label={revealed ? card.name : 'Карта Таро'}
    >
      {revealed ? (
        <>
          <span
            style={{
              fontSize: 42,
              color: 'var(--accent-2)',
              transform: card.reversed ? 'rotate(180deg)' : 'none',
              filter: 'drop-shadow(0 0 12px rgba(212,176,106,0.5))',
            }}
          >
            {card.symbol}
          </span>
          <span
            style={{
              fontSize: 13,
              color: 'var(--text)',
              letterSpacing: '0.5px',
              textAlign: 'center',
              padding: '0 8px',
              fontFamily: 'Georgia, serif',
            }}
          >
            {card.name}
          </span>
          {card.reversed && (
            <span style={{ fontSize: 10, color: 'var(--muted)' }}>
              перевёрнутая
            </span>
          )}
        </>
      ) : (
        <span
          style={{
            fontSize: 26,
            color: 'rgba(200, 190, 255, 0.35)',
            fontFamily: 'Georgia, serif',
          }}
        >
          ✦
        </span>
      )}
    </button>
  );
}
