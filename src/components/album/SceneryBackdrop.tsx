import React from 'react';
import { CustomThemeStyle } from '@/lib/theme-types';

interface SceneryBackdropProps {
  theme: CustomThemeStyle;
  compact?: boolean;
  className?: string;
}

export function SceneryBackdrop({ theme, compact = false, className = '' }: SceneryBackdropProps) {
  const { palette, sceneryType, isDarkScene } = theme;
  const uid = React.useId().replace(/:/g, '');

  const gradientBg = `linear-gradient(165deg, ${palette.skyTop} 0%, ${palette.skyMid} 52%, ${palette.skyBottom} 100%)`;

  return (
    <div
      className={`absolute inset-0 overflow-hidden pointer-events-none select-none ${className}`}
      style={{ background: gradientBg }}
    >
      {/* Ambient Radial Glow */}
      <div
        className="absolute -top-1/4 right-1/4 w-3/4 h-3/4 rounded-full blur-3xl opacity-45"
        style={{
          background: `radial-gradient(circle, ${palette.accentColor}66 0%, transparent 70%)`,
        }}
      />

      {/* Procedural SVG Scenery Illustration */}
      <svg
        viewBox="0 0 800 600"
        preserveAspectRatio="none"
        className="absolute inset-0 w-full h-full"
        aria-hidden="true"
      >
        <defs>
          <linearGradient id={`aurora-${uid}`} x1="0%" y1="0%" x2="100%" y2="100%">
            <stop offset="0%" stopColor={palette.accentColor} stopOpacity="0.65" />
            <stop offset="50%" stopColor={palette.skyBottom} stopOpacity="0.4" />
            <stop offset="100%" stopColor={palette.accentColor} stopOpacity="0.1" />
          </linearGradient>
          <linearGradient id={`sun-${uid}`} x1="0%" y1="0%" x2="0%" y2="100%">
            <stop offset="0%" stopColor={palette.accentColor} stopOpacity="0.9" />
            <stop offset="100%" stopColor={palette.skyBottom} stopOpacity="0.2" />
          </linearGradient>
        </defs>

        {/* Starfield for dark or cosmic scenes */}
        {(isDarkScene || sceneryType === 'starry' || sceneryType === 'aurora' || sceneryType === 'cityrain') && (
          <g fill="#ffffff" opacity="0.75">
            {[
              [65, 55, 1.8], [140, 95, 1.2], [220, 42, 2.1], [310, 88, 1.4],
              [410, 35, 1.9], [490, 105, 1.3], [585, 48, 2.2], [670, 82, 1.5],
              [745, 50, 1.8], [105, 160, 1.1], [275, 145, 1.6], [530, 155, 1.3],
              [640, 170, 1.7], [760, 130, 1.2], [180, 210, 1.0], [450, 185, 1.4],
            ].map(([cx, cy, r], idx) => (
              <circle key={idx} cx={cx} cy={cy} r={compact ? Number(r) * 1.2 : r} opacity={0.4 + (idx % 5) * 0.14} />
            ))}
          </g>
        )}

        {/* AURORA */}
        {sceneryType === 'aurora' && (
          <g>
            <path
              d="M-20,180 C150,70 290,240 460,120 C610,15 710,170 830,90 L830,270 C670,310 530,190 360,260 C190,330 90,220 -20,280 Z"
              fill={`url(#aurora-${uid})`}
              opacity="0.75"
            />
            <path
              d="M0,450 L130,360 L250,430 L390,340 L520,425 L660,350 L800,440 L800,600 L0,600 Z"
              fill={palette.horizonSecondary}
              opacity="0.85"
            />
            <path
              d="M0,510 L90,465 L180,505 L290,445 L420,515 L560,455 L690,510 L800,470 L800,600 L0,600 Z"
              fill={palette.horizonColor}
            />
          </g>
        )}

        {/* MOUNTAINS */}
        {sceneryType === 'mountains' && (
          <g>
            <circle cx="620" cy="145" r="56" fill={`url(#sun-${uid})`} opacity="0.85" />
            <path
              d="M0,430 L120,310 L230,385 L370,265 L510,375 L640,295 L800,410 L800,600 L0,600 Z"
              fill={palette.horizonSecondary}
              opacity="0.6"
            />
            <path
              d="M0,480 L95,415 L205,470 L325,380 L455,465 L590,390 L715,460 L800,420 L800,600 L0,600 Z"
              fill={palette.horizonColor}
              opacity="0.85"
            />
            <ellipse cx="220" cy="400" rx="180" ry="18" fill="#ffffff" opacity="0.22" />
            <ellipse cx="580" cy="425" rx="200" ry="20" fill="#ffffff" opacity="0.2" />
          </g>
        )}

        {/* OCEAN */}
        {sceneryType === 'ocean' && (
          <g>
            <circle cx="400" cy="240" r="68" fill={`url(#sun-${uid})`} opacity="0.8" />
            <path
              d="M0,410 Q120,385 240,410 T480,410 T720,410 T800,410 L800,600 L0,600 Z"
              fill={palette.horizonSecondary}
              opacity="0.5"
            />
            <path
              d="M0,455 Q100,430 200,455 T400,455 T600,455 T800,455 L800,600 L0,600 Z"
              fill={palette.horizonColor}
              opacity="0.72"
            />
            <path
              d="M0,508 Q150,485 300,508 T600,508 T800,508 L800,600 L0,600 Z"
              fill={palette.horizonColor}
              opacity="0.92"
            />
            <g stroke="#ffffff" strokeWidth="2" opacity="0.35">
              <line x1="340" y1="435" x2="460" y2="435" />
              <line x1="365" y1="455" x2="435" y2="455" />
              <line x1="380" y1="475" x2="420" y2="475" />
            </g>
          </g>
        )}

        {/* BLOSSOM */}
        {sceneryType === 'blossom' && (
          <g>
            <circle cx="600" cy="160" r="72" fill={palette.accentColor} opacity="0.22" />
            <path
              d="M0,475 Q220,415 440,465 T800,445 L800,600 L0,600 Z"
              fill={palette.horizonSecondary}
              opacity="0.4"
            />
            <path
              d="M0,520 Q280,475 560,515 T800,495 L800,600 L0,600 Z"
              fill={palette.horizonColor}
              opacity="0.6"
            />
            {/* Branch */}
            <path d="M-10,90 Q140,120 260,70 Q320,48 390,82" stroke={palette.horizonColor} strokeWidth="6" fill="none" opacity="0.55" />
            {/* Floating sakura petals */}
            {[
              [90, 95, 18], [165, 65, -20], [240, 110, 35], [310, 80, -10],
              [370, 130, 45], [510, 175, 22], [650, 120, -30], [720, 210, 15],
              [140, 260, 40], [440, 300, -25], [610, 320, 18],
            ].map(([x, y, rot], idx) => (
              <ellipse
                key={idx}
                cx={x}
                cy={y}
                rx="9"
                ry="5"
                transform={`rotate(${rot} ${x} ${y})`}
                fill={idx % 2 === 0 ? palette.accentColor : '#ffffff'}
                opacity="0.65"
              />
            ))}
          </g>
        )}

        {/* STARRY */}
        {sceneryType === 'starry' && (
          <g>
            <circle cx="640" cy="115" r="42" fill={palette.accentColor} opacity="0.9" />
            <circle cx="658" cy="105" r="38" fill={palette.skyTop} />
            {/* Constellation lines */}
            <polyline
              points="120,120 190,95 255,140 330,110"
              stroke={palette.accentColor}
              strokeWidth="1.2"
              strokeDasharray="4 4"
              fill="none"
              opacity="0.5"
            />
            <path
              d="M0,475 Q220,425 460,470 T800,445 L800,600 L0,600 Z"
              fill={palette.horizonSecondary}
              opacity="0.7"
            />
            <path
              d="M0,515 Q260,485 520,520 T800,490 L800,600 L0,600 Z"
              fill={palette.horizonColor}
            />
          </g>
        )}

        {/* CITYRAIN */}
        {sceneryType === 'cityrain' && (
          <g>
            {/* Bokeh lights */}
            {[
              [140, 260, 34], [280, 220, 24], [520, 250, 38], [670, 200, 28],
            ].map(([cx, cy, r], i) => (
              <circle key={i} cx={cx} cy={cy} r={r} fill={palette.accentColor} opacity="0.22" />
            ))}
            {/* City skyline */}
            <path
              d="M0,600 L0,430 L55,430 L55,360 L115,360 L115,410 L165,410 L165,310 L235,310 L235,425 L295,425 L295,345 L360,345 L360,400 L420,400 L420,285 L495,285 L495,390 L555,390 L555,335 L625,335 L625,415 L685,415 L685,355 L750,355 L750,430 L800,430 L800,600 Z"
              fill={palette.horizonColor}
              opacity="0.88"
            />
            {/* Rain streaks */}
            <g stroke="#ffffff" strokeWidth="1.2" opacity="0.24">
              {[70, 140, 210, 280, 350, 420, 490, 560, 630, 700, 760].map((x, idx) => (
                <line key={idx} x1={x} y1={(idx * 45) % 220} x2={x - 24} y2={(idx * 45) % 220 + 90} />
              ))}
            </g>
          </g>
        )}

        {/* SUNSET */}
        {sceneryType === 'sunset' && (
          <g>
            <circle cx="400" cy="310" r="95" fill={`url(#sun-${uid})`} opacity="0.85" />
            <path
              d="M0,445 Q180,395 360,440 T800,420 L800,600 L0,600 Z"
              fill={palette.horizonSecondary}
              opacity="0.55"
            />
            <path
              d="M0,495 Q240,460 480,500 T800,475 L800,600 L0,600 Z"
              fill={palette.horizonColor}
              opacity="0.85"
            />
          </g>
        )}

        {/* FOREST */}
        {sceneryType === 'forest' && (
          <g>
            {/* Sunbeams */}
            <polygon points="120,0 240,0 420,600 220,600" fill="#ffffff" opacity="0.16" />
            <polygon points="360,0 450,0 640,600 470,600" fill="#ffffff" opacity="0.12" />
            <path
              d="M0,450 L60,360 L110,445 L175,335 L235,445 L305,355 L370,450 L440,340 L515,445 L580,365 L650,450 L720,345 L800,445 L800,600 L0,600 Z"
              fill={palette.horizonSecondary}
              opacity="0.55"
            />
            <path
              d="M0,515 Q250,480 500,510 T800,490 L800,600 L0,600 Z"
              fill={palette.horizonColor}
              opacity="0.8"
            />
            {/* Fireflies */}
            {[[190, 320], [340, 260], [510, 300], [640, 370]].map(([cx, cy], idx) => (
              <circle key={idx} cx={cx} cy={cy} r="5" fill={palette.accentColor} opacity="0.65" />
            ))}
          </g>
        )}

        {/* DESERT */}
        {sceneryType === 'desert' && (
          <g>
            <circle cx="560" cy="185" r="78" fill={`url(#sun-${uid})`} opacity="0.85" />
            <path
              d="M0,420 Q200,345 410,415 T800,395 L800,600 L0,600 Z"
              fill={palette.horizonSecondary}
              opacity="0.65"
            />
            <path
              d="M0,485 Q240,420 490,490 T800,465 L800,600 L0,600 Z"
              fill={palette.horizonColor}
              opacity="0.9"
            />
          </g>
        )}

        {/* CAFE */}
        {sceneryType === 'cafe' && (
          <g>
            <circle cx="180" cy="110" r="65" fill={palette.accentColor} opacity="0.24" />
            <circle cx="620" cy="90" r="80" fill={palette.accentColor} opacity="0.2" />
            <path
              d="M0,510 Q240,475 480,505 T800,485 L800,600 L0,600 Z"
              fill={palette.horizonSecondary}
              opacity="0.35"
            />
            <path
              d="M0,545 Q300,520 600,545 T800,535 L800,600 L0,600 Z"
              fill={palette.horizonColor}
              opacity="0.48"
            />
          </g>
        )}

        {/* RETRO */}
        {sceneryType === 'retro' && (
          <g>
            <circle cx="400" cy="285" r="115" fill={palette.accentColor} opacity="0.65" />
            {[315, 338, 360].map((y, idx) => (
              <rect key={idx} x="240" y={y} width="320" height={4 + idx * 2} fill={palette.skyMid} opacity="0.85" />
            ))}
            <path
              d="M0,485 L180,410 L350,475 L540,400 L800,480 L800,600 L0,600 Z"
              fill={palette.horizonColor}
              opacity="0.85"
            />
          </g>
        )}

        {/* LAVENDER */}
        {sceneryType === 'lavender' && (
          <g>
            <circle cx="200" cy="145" r="64" fill={palette.accentColor} opacity="0.2" />
            <path
              d="M0,435 Q220,385 460,435 T800,410 L800,600 L0,600 Z"
              fill={palette.horizonSecondary}
              opacity="0.45"
            />
            <path
              d="M0,490 Q260,445 520,490 T800,465 L800,600 L0,600 Z"
              fill={palette.horizonColor}
              opacity="0.72"
            />
            {[60, 130, 210, 580, 660, 740].map((x, idx) => (
              <g key={idx} stroke={palette.horizonColor} strokeWidth="2.5" opacity="0.6">
                <line x1={x} y1="600" x2={x + (idx % 2 === 0 ? 8 : -8)} y2="495" />
                <circle cx={x + (idx % 2 === 0 ? 6 : -6)} cy="495" r="5" fill={palette.accentColor} stroke="none" />
                <circle cx={x + (idx % 2 === 0 ? 5 : -5)} cy="510" r="4.5" fill={palette.accentColor} stroke="none" />
              </g>
            ))}
          </g>
        )}
      </svg>

      {/* Tactile Fine Scrapbook Grain Overlay */}
      <div
        className="absolute inset-0 opacity-20"
        style={{
          backgroundImage: 'radial-gradient(rgba(255,255,255,0.45) 0.7px, transparent 0.7px)',
          backgroundSize: '14px 14px',
        }}
      />
    </div>
  );
}
