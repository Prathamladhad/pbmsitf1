import React from 'react';

interface ProgressRingProps {
  progress: number; // 0 to 100
  size?: number;     // diameter in pixels
  strokeWidth?: number;
  color?: string;    // CSS color value
  backgroundColor?: string;
}

export default function ProgressRing({
  progress,
  size = 48,
  strokeWidth = 4,
  color = 'var(--color-blue)',
  backgroundColor = 'var(--border-color)',
}: ProgressRingProps) {
  const radius = (size - strokeWidth) / 2;
  const circumference = radius * 2 * Math.PI;
  const strokeDashoffset = circumference - (Math.min(100, Math.max(0, progress)) / 100) * circumference;

  return (
    <svg width={size} height={size} style={{ transform: 'rotate(-90deg)' }}>
      {/* Background circle */}
      <circle
        stroke={backgroundColor}
        fill="transparent"
        strokeWidth={strokeWidth}
        r={radius}
        cx={size / 2}
        cy={size / 2}
      />
      {/* Foreground progress circle */}
      <circle
        stroke={color}
        fill="transparent"
        strokeWidth={strokeWidth}
        strokeDasharray={`${circumference} ${circumference}`}
        style={{
          strokeDashoffset,
          transition: 'stroke-dashoffset 0.35s ease-in-out',
        }}
        strokeLinecap="round"
        r={radius}
        cx={size / 2}
        cy={size / 2}
      />
    </svg>
  );
}
