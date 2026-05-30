import React from 'react';
import { ProcessingStatus as StatusType } from '../../lib/types';

interface ProcessingStatusProps {
  status: StatusType;
}

export default function ProcessingStatus({ status }: ProcessingStatusProps) {
  if (status.stage === 'idle') return null;

  const stages: { key: StatusType['stage']; label: string; icon: string }[] = [
    { key: 'extracting', label: 'Extracting PDF', icon: '📄' },
    { key: 'cleaning', label: 'Cleaning Text', icon: '🧼' },
    { key: 'chunking', label: 'Chunking', icon: '✂️' },
    { key: 'identifying', label: 'Identifying Concepts', icon: '🔑' },
    { key: 'simplifying', label: 'Simplifying', icon: '🧠' },
    { key: 'rendering', label: 'Compiling Formats', icon: '🎨' },
  ];

  const getStageIndex = (stage: StatusType['stage']) => {
    if (stage === 'complete') return stages.length;
    if (stage === 'error') return -1;
    return stages.findIndex((s) => s.key === stage);
  };

  const currentStageIndex = getStageIndex(status.stage);

  // Time remaining estimates based on current stage
  const getEstimatedTime = (stage: StatusType['stage']) => {
    switch (stage) {
      case 'extracting': return 'about 15 seconds remaining';
      case 'cleaning': return 'about 12 seconds remaining';
      case 'chunking': return 'about 10 seconds remaining';
      case 'identifying': return 'about 8 seconds remaining';
      case 'simplifying': return 'about 5 seconds remaining';
      case 'rendering': return 'just a few moments...';
      case 'complete': return 'Done!';
      default: return '';
    }
  };

  return (
    <div
      style={{
        backgroundColor: 'var(--bg-card)',
        border: '3px solid var(--border-color)',
        borderRadius: 'var(--radius-lg)',
        padding: '24px',
        boxShadow: 'var(--shadow-md)',
        width: '100%',
        boxSizing: 'border-box',
        margin: '16px 0',
      }}
    >
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '16px' }}>
        <h3 style={{ margin: 0 }}>⚙️ AI Pipeline Progress</h3>
        {status.stage !== 'complete' && status.stage !== 'error' && (
          <span style={{ fontSize: '0.85rem', color: 'var(--color-blue)', fontWeight: 'bold' }}>
            {getEstimatedTime(status.stage)}
          </span>
        )}
      </div>

      {/* Pulsing Progress Bar */}
      <div
        style={{
          height: '24px',
          backgroundColor: 'var(--bg-primary)',
          borderRadius: '12px',
          overflow: 'hidden',
          border: '2px solid var(--border-color)',
          position: 'relative',
          marginBottom: '16px',
        }}
      >
        <div
          style={{
            height: '100%',
            width: `${status.progress}%`,
            backgroundColor: status.stage === 'error' ? 'var(--color-vermillion)' : 'var(--color-purple)',
            transition: 'width 0.4s ease-in-out',
            animation: status.stage !== 'complete' && status.stage !== 'error' ? 'pulseProgress 1.5s infinite ease-in-out' : 'none',
          }}
        />
        <span
          style={{
            position: 'absolute',
            left: '50%',
            top: '50%',
            transform: 'translate(-50%, -50%)',
            fontSize: '0.85rem',
            fontWeight: 'bold',
            color: '#1A1A1A',
          }}
        >
          {status.progress}%
        </span>
      </div>

      {/* Dynamic Status Message */}
      <div
        style={{
          backgroundColor: 'var(--bg-primary)',
          padding: '12px 16px',
          borderRadius: 'var(--radius-sm)',
          borderLeft: `4px solid ${status.stage === 'error' ? 'var(--color-vermillion)' : 'var(--color-blue)'}`,
          marginBottom: '20px',
        }}
      >
        <p style={{ margin: 0, fontSize: '0.95rem', fontWeight: 'bold' }}>{status.message}</p>
        {status.chunk_total > 0 && (
          <p style={{ margin: '4px 0 0 0', fontSize: '0.85rem', color: 'var(--text-secondary)' }}>
            Processing section {status.chunk_current} of {status.chunk_total}...
          </p>
        )}
      </div>

      {/* Step Indicators */}
      <div
        style={{
          display: 'flex',
          justifyContent: 'space-between',
          flexWrap: 'wrap',
          gap: '12px',
        }}
      >
        {stages.map((stage, idx) => {
          const isDone = idx < currentStageIndex;
          const isActive = idx === currentStageIndex;
          
          let stateColor = 'var(--text-secondary)';
          let stateBg = 'transparent';
          let border = '2px solid var(--border-color)';

          if (isDone) {
            stateColor = 'var(--color-teal)';
            stateBg = 'rgba(0, 158, 115, 0.08)';
            border = '2px solid var(--color-teal)';
          } else if (isActive) {
            stateColor = 'var(--color-purple)';
            stateBg = 'rgba(204, 121, 167, 0.08)';
            border = '2px solid var(--color-purple)';
          }

          return (
            <div
              key={stage.key}
              style={{
                flex: '1 1 130px',
                padding: '8px 10px',
                borderRadius: 'var(--radius-sm)',
                border,
                backgroundColor: stateBg,
                color: stateColor,
                display: 'flex',
                alignItems: 'center',
                gap: '6px',
                fontSize: '0.8rem',
                fontWeight: isActive || isDone ? 'bold' : 'normal',
                opacity: isDone || isActive ? 1 : 0.6,
              }}
            >
              <span>{isDone ? '✓' : stage.icon}</span>
              <span>{stage.label}</span>
            </div>
          );
        })}
      </div>

    </div>
  );
}
