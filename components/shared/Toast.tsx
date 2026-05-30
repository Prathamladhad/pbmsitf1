import React, { useEffect } from 'react';

interface ToastProps {
  message: string;
  type?: 'success' | 'error' | 'info';
  onClose: () => void;
  duration?: number;
}

export default function Toast({
  message,
  type = 'success',
  onClose,
  duration = 3000,
}: ToastProps) {
  useEffect(() => {
    const timer = setTimeout(() => {
      onClose();
    }, duration);
    return () => clearTimeout(timer);
  }, [duration, onClose]);

  // Map type to background and border colors in custom CSS
  let bgColor = 'var(--bg-card)';
  let borderColor = 'var(--color-teal)';
  let textColor = 'var(--text-primary)';

  if (type === 'error') {
    borderColor = 'var(--color-vermillion)';
    bgColor = 'rgba(213, 94, 0, 0.1)';
  } else if (type === 'success') {
    borderColor = 'var(--color-teal)';
    bgColor = 'rgba(0, 158, 115, 0.1)';
  } else {
    borderColor = 'var(--color-blue)';
    bgColor = 'rgba(0, 114, 178, 0.1)';
  }

  return (
    <div
      style={{
        position: 'fixed',
        bottom: '24px',
        right: '24px',
        backgroundColor: bgColor,
        color: textColor,
        border: `3px solid ${borderColor}`,
        borderRadius: 'var(--radius-md)',
        padding: '16px 24px',
        boxShadow: 'var(--shadow-lg)',
        zIndex: 9999,
        fontFamily: 'inherit',
        display: 'flex',
        alignItems: 'center',
        gap: '12px',
        animation: 'slideUpFade 0.25s ease-out',
        maxWidth: '350px',
      }}
    >
      <div style={{ flex: 1, fontSize: '0.95rem', fontWeight: 'bold' }}>{message}</div>
      <button
        onClick={onClose}
        style={{
          background: 'none',
          border: 'none',
          color: 'inherit',
          cursor: 'pointer',
          fontWeight: 'bold',
          padding: '4px 8px',
          borderRadius: 'var(--radius-sm)',
          fontSize: '1rem',
        }}
        aria-label="Close notification"
      >
        ×
      </button>
    </div>
  );
}
