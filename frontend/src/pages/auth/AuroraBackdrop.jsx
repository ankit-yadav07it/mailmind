export function AuroraBackdrop() {
  return (
    <div className="aurora-bg" aria-hidden="true">
      <div className="aurora-glow" />
      <svg
        className="aurora-ribbons"
        viewBox="0 0 1440 900"
        preserveAspectRatio="none"
        xmlns="http://www.w3.org/2000/svg"
      >
        <defs>
          <linearGradient id="ribbon1" x1="0%" y1="100%" x2="100%" y2="0%">
            <stop offset="0%" stopColor="#00f5d4" stopOpacity="0.65" />
            <stop offset="45%" stopColor="#ec4899" stopOpacity="0.7" />
            <stop offset="100%" stopColor="#fbbf24" stopOpacity="0.55" />
          </linearGradient>
          <linearGradient id="ribbon2" x1="0%" y1="0%" x2="100%" y2="100%">
            <stop offset="0%" stopColor="#22d3ee" stopOpacity="0.7" />
            <stop offset="50%" stopColor="#a855f7" stopOpacity="0.65" />
            <stop offset="100%" stopColor="#38bdf8" stopOpacity="0.6" />
          </linearGradient>
          <linearGradient id="ribbon3" x1="20%" y1="100%" x2="80%" y2="0%">
            <stop offset="0%" stopColor="#818cf8" stopOpacity="0.55" />
            <stop offset="50%" stopColor="#f472b6" stopOpacity="0.7" />
            <stop offset="100%" stopColor="#fde047" stopOpacity="0.5" />
          </linearGradient>
          <filter id="softGlow" x="-20%" y="-20%" width="140%" height="140%">
            <feGaussianBlur stdDeviation="3" result="blur" />
            <feMerge>
              <feMergeNode in="blur" />
              <feMergeNode in="SourceGraphic" />
            </feMerge>
          </filter>
        </defs>

        <path
          d="M-80,760 C220,580 420,240 760,340 C1060,425 1240,140 1520,60"
          fill="none"
          stroke="url(#ribbon1)"
          strokeWidth="2.5"
          filter="url(#softGlow)"
        />
        <path
          d="M-60,840 C260,640 460,320 800,420 C1100,505 1290,220 1540,120"
          fill="none"
          stroke="url(#ribbon2)"
          strokeWidth="2"
          filter="url(#softGlow)"
        />
        <path
          d="M120,940 C420,660 620,210 960,260 C1220,300 1360,480 1540,420"
          fill="none"
          stroke="url(#ribbon3)"
          strokeWidth="2.2"
          filter="url(#softGlow)"
        />
        <path
          d="M-120,320 C180,140 460,60 720,220 C980,380 1160,720 1520,640"
          fill="none"
          stroke="url(#ribbon2)"
          strokeWidth="1.8"
          opacity="0.7"
          filter="url(#softGlow)"
        />
        <path
          d="M280,940 C440,560 720,460 980,680 C1160,830 1340,780 1520,660"
          fill="none"
          stroke="url(#ribbon1)"
          strokeWidth="1.6"
          opacity="0.7"
        />
      </svg>
    </div>
  );
}

export function MailMindLogo({ variant = 'gradient', size = 40 }) {
  const isWhite = variant === 'white';
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 48 48"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      aria-hidden="true"
    >
      <defs>
        <linearGradient id="mailmindPrism" x1="4" y1="6" x2="44" y2="44" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stopColor="#06e4c9" />
          <stop offset="50%" stopColor="#5b7cff" />
          <stop offset="100%" stopColor="#d946ef" />
        </linearGradient>
      </defs>
      <path
        d="M24 4L42 38H33.5L24 19.5L14.5 38H6L24 4Z"
        fill={isWhite ? '#FFFFFF' : 'url(#mailmindPrism)'}
      />
      <path
        d="M24 25L30.5 38H17.5L24 25Z"
        fill={isWhite ? 'rgba(255,255,255,0.65)' : '#0f172a'}
        fillOpacity={isWhite ? '0.85' : '0.18'}
      />
    </svg>
  );
}
