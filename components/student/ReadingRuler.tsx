import React, { useEffect, useState } from 'react';

interface ReadingRulerProps {
  visible: boolean;
}

export default function ReadingRuler({ visible }: ReadingRulerProps) {
  const [rulerTop, setRulerTop] = useState(200);
  const [isMobile, setIsMobile] = useState(false);

  useEffect(() => {
    if (!visible) return;

    // Detect mobile vs desktop
    const checkDevice = () => {
      setIsMobile(window.innerWidth <= 768);
    };
    checkDevice();
    window.addEventListener('resize', checkDevice);

    // Desktop mousemove tracking
    const handleMouseMove = (e: MouseEvent) => {
      if (!isMobile) {
        setRulerTop(e.clientY);
      }
    };

    window.addEventListener('mousemove', handleMouseMove);

    return () => {
      window.removeEventListener('resize', checkDevice);
      window.removeEventListener('mousemove', handleMouseMove);
    };
  }, [visible, isMobile]);

  if (!visible) return null;

  // Mobile layout uses a fixed position relative to the viewport (e.g. 40% height)
  // while desktop follows the cursor's vertical position
  const inlineStyle: React.CSSProperties = isMobile
    ? {
        position: 'fixed',
        left: 0,
        right: 0,
        top: '40vh',
        height: '2.2em',
        backgroundColor: 'rgba(230, 159, 0, 0.22)',
        borderTop: '2px dashed var(--color-orange)',
        borderBottom: '2px dashed var(--color-orange)',
        pointerEvents: 'none',
        zIndex: 50,
        transition: 'transform 0.1s ease-out',
        transform: 'translateY(-50%)',
      }
    : {
        position: 'fixed',
        left: 0,
        right: 0,
        top: 0,
        height: '2.2em',
        backgroundColor: 'rgba(230, 159, 0, 0.22)',
        borderTop: '2px dashed var(--color-orange)',
        borderBottom: '2px dashed var(--color-orange)',
        pointerEvents: 'none',
        zIndex: 50,
        transform: `translateY(${rulerTop - 20}px)`, // Adjust offset to center on cursor
        transition: 'transform 0.05s ease-out',
      };

  return <div style={inlineStyle} />;
}
