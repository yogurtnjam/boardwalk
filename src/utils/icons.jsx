import React from 'react';

const BASE = {
  viewBox: '0 0 24 24',
  fill: 'none',
  stroke: 'currentColor',
  strokeWidth: 2,
  strokeLinecap: 'round',
  strokeLinejoin: 'round',
};

export function IconClose({ size = 10, style, ...props }) {
  return (
    <svg width={size} height={size} {...BASE} style={style} {...props}>
      <line x1="18" y1="6" x2="6" y2="18" />
      <line x1="6" y1="6" x2="18" y2="18" />
    </svg>
  );
}

export function IconMinimize({ size = 10, style, ...props }) {
  return (
    <svg width={size} height={size} {...BASE} style={style} {...props}>
      <line x1="5" y1="19" x2="19" y2="19" />
    </svg>
  );
}

export function IconMaximize({ size = 10, style, ...props }) {
  return (
    <svg width={size} height={size} {...BASE} style={style} {...props}>
      <rect x="3" y="3" width="18" height="18" rx="2" ry="2" />
    </svg>
  );
}

export function IconRestore({ size = 10, style, ...props }) {
  return (
    <svg width={size} height={size} {...BASE} style={style} {...props}>
      <rect x="6" y="3" width="15" height="15" rx="1" ry="1" />
      <path d="M3 8v10a2 2 0 0 0 2 2h10" />
    </svg>
  );
}

export function IconPin({ size = 12, style, ...props }) {
  return (
    <svg width={size} height={size} {...BASE} style={style} {...props}>
      <path d="M15 4.5L9.5 10 7 12.5 4 12l-2 2 5.5 5.5 2-2-.5-3L11.5 12 17 6.5" />
      <line x1="9" y1="15" x2="4.5" y2="19.5" />
      <path d="M14.5 4L20 9.5" />
    </svg>
  );
}

export function IconNotepad({ size = 10, style, ...props }) {
  return (
    <svg width={size} height={size} {...BASE} style={style} {...props}>
      <path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z" />
      <polyline points="14 2 14 8 20 8" />
      <line x1="8" y1="13" x2="16" y2="13" />
      <line x1="8" y1="17" x2="12" y2="17" />
    </svg>
  );
}

export function IconFlame({ size = 10, style, ...props }) {
  return (
    <svg width={size} height={size} {...BASE} style={style} {...props}>
      <path d="M12 2c.5 3.5-1.5 6-1.5 6 1 1.5 2.5 2 3.5 1.5C15.5 13 13 16 13 16s2-1.5 2.5-4c3 2 1.5 7-2.5 8-4 1-7-2-7-6 0-3 2-5 3.5-7.5C10.5 4.5 11 3 12 2z" />
    </svg>
  );
}

export function IconRetry({ size = 12, style, ...props }) {
  return (
    <svg width={size} height={size} {...BASE} style={style} {...props}>
      <polyline points="1 4 1 10 7 10" />
      <path d="M3.51 15a9 9 0 1 0 2.13-9.36L1 10" />
    </svg>
  );
}

export function IconScissors({ size = 12, style, ...props }) {
  return (
    <svg width={size} height={size} {...BASE} style={style} {...props}>
      <circle cx="6" cy="6" r="3" />
      <circle cx="6" cy="18" r="3" />
      <line x1="20" y1="4" x2="8.12" y2="15.88" />
      <line x1="14.47" y1="14.48" x2="20" y2="20" />
      <line x1="8.12" y1="8.12" x2="12" y2="12" />
    </svg>
  );
}

export function IconChevronLeft({ size = 14, style, ...props }) {
  return (
    <svg width={size} height={size} {...BASE} style={style} {...props}>
      <polyline points="15 18 9 12 15 6" />
    </svg>
  );
}

export function IconChevronRight({ size = 14, style, ...props }) {
  return (
    <svg width={size} height={size} {...BASE} style={style} {...props}>
      <polyline points="9 18 15 12 9 6" />
    </svg>
  );
}

export function IconHeart({ size = 16, style, ...props }) {
  return (
    <svg width={size} height={size} {...BASE} style={style} {...props}>
      <path d="M20.84 4.61a5.5 5.5 0 0 0-7.78 0L12 5.67l-1.06-1.06a5.5 5.5 0 0 0-7.78 7.78l1.06 1.06L12 21.23l7.78-7.78 1.06-1.06a5.5 5.5 0 0 0 0-7.78z" />
    </svg>
  );
}

export function IconClipboard({ size = 16, style, ...props }) {
  return (
    <svg width={size} height={size} {...BASE} style={style} {...props}>
      <path d="M16 4h2a2 2 0 0 1 2 2v14a2 2 0 0 1-2 2H6a2 2 0 0 1-2-2V6a2 2 0 0 1 2-2h2" />
      <rect x="8" y="2" width="8" height="4" rx="1" ry="1" />
      <path d="M9 14l2 2 4-4" />
    </svg>
  );
}

export function IconChat({ size = 16, style, ...props }) {
  return (
    <svg width={size} height={size} {...BASE} style={style} {...props}>
      <path d="M21 15a2 2 0 0 1-2 2H7l-4 4V5a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2z" />
    </svg>
  );
}

export function IconStar({ size = 16, style, ...props }) {
  return (
    <svg width={size} height={size} {...BASE} style={style} {...props}>
      <polygon points="12 2 15.09 8.26 22 9.27 17 14.14 18.18 21.02 12 17.77 5.82 21.02 7 14.14 2 9.27 8.91 8.26 12 2" />
    </svg>
  );
}

export function WeatherIcon({ condition, size = 18, style, ...props }) {
  const svgProps = { width: size, height: size, ...BASE, style, ...props };

  switch (condition) {
    case 'Clear':
      return (
        <svg {...svgProps}>
          <circle cx="12" cy="12" r="5" />
          <line x1="12" y1="1" x2="12" y2="3" />
          <line x1="12" y1="21" x2="12" y2="23" />
          <line x1="4.22" y1="4.22" x2="5.64" y2="5.64" />
          <line x1="18.36" y1="18.36" x2="19.78" y2="19.78" />
          <line x1="1" y1="12" x2="3" y2="12" />
          <line x1="21" y1="12" x2="23" y2="12" />
          <line x1="4.22" y1="19.78" x2="5.64" y2="18.36" />
          <line x1="18.36" y1="5.64" x2="19.78" y2="4.22" />
        </svg>
      );
    case 'Clouds':
      return (
        <svg {...svgProps}>
          <path d="M18 10h-1.26A8 8 0 1 0 9 20h9a5 5 0 0 0 0-10z" />
        </svg>
      );
    case 'Rain':
      return (
        <svg {...svgProps}>
          <path d="M18 10h-1.26A8 8 0 1 0 9 20h9a5 5 0 0 0 0-10z" />
          <line x1="8" y1="21" x2="8" y2="23" />
          <line x1="12" y1="21" x2="12" y2="23" />
          <line x1="16" y1="21" x2="16" y2="23" />
        </svg>
      );
    case 'Drizzle':
      return (
        <svg {...svgProps}>
          <path d="M18 10h-1.26A8 8 0 1 0 9 20h9a5 5 0 0 0 0-10z" />
          <circle cx="10" cy="22" r="0.5" fill="currentColor" />
          <circle cx="14" cy="22" r="0.5" fill="currentColor" />
        </svg>
      );
    case 'Thunderstorm':
      return (
        <svg {...svgProps}>
          <path d="M18 10h-1.26A8 8 0 1 0 9 20h9a5 5 0 0 0 0-10z" />
          <polyline points="13 16 11 20 15 20 13 24" />
        </svg>
      );
    case 'Snow':
      return (
        <svg {...svgProps}>
          <path d="M18 10h-1.26A8 8 0 1 0 9 20h9a5 5 0 0 0 0-10z" />
          <circle cx="9" cy="22" r="0.75" fill="currentColor" />
          <circle cx="13" cy="22" r="0.75" fill="currentColor" />
          <circle cx="17" cy="22" r="0.75" fill="currentColor" />
        </svg>
      );
    case 'Mist':
    case 'Fog':
    case 'Haze':
      return (
        <svg {...svgProps}>
          <path d="M3 8h18" />
          <path d="M5 12h14" />
          <path d="M7 16h10" />
        </svg>
      );
    default:
      //sun partly behind cloud
      return (
        <svg {...svgProps}>
          <path d="M17 10h-1.26A8 8 0 1 0 9 20h8a4 4 0 0 0 0-8" />
          <circle cx="17" cy="7" r="4" />
          <line x1="17" y1="1" x2="17" y2="2" />
          <line x1="22" y1="7" x2="23" y2="7" />
          <line x1="20.5" y1="3.5" x2="21.2" y2="2.8" />
        </svg>
      );
  }
}
