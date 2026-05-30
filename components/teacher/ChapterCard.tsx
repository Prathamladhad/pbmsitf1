import React from 'react';
import Link from 'next/link';
import { ChapterData } from '../../lib/types';

interface ChapterCardProps {
  chapter: ChapterData;
  onDelete?: (id: string) => void;
}

export default function ChapterCard({ chapter, onDelete }: ChapterCardProps) {
  // Format subject emojis
  const getSubjectEmoji = (subject: string) => {
    switch (subject.toLowerCase()) {
      case 'science': return '🔬';
      case 'maths': return '📐';
      case 'social science': return '🌍';
      case 'english': return '📚';
      case 'hindi': return '✍️';
      default: return '📖';
    }
  };

  const formattedDate = new Date(chapter.created_at).toLocaleDateString(undefined, {
    month: 'short',
    day: 'numeric',
    year: 'numeric',
  });

  return (
    <div
      style={{
        backgroundColor: 'var(--bg-card)',
        border: '3px solid var(--border-color)',
        borderRadius: 'var(--radius-md)',
        padding: '20px',
        boxShadow: 'var(--shadow-sm)',
        display: 'flex',
        flexDirection: 'column',
        gap: '12px',
        transition: 'transform 0.15s ease, box-shadow 0.15s ease',
      }}
    >
      {/* Title & Subject */}
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start' }}>
        <h3
          style={{
            margin: 0,
            fontSize: '1.2rem',
            color: 'var(--text-primary)',
            lineHeight: '1.4',
            maxWidth: '80%',
          }}
        >
          {getSubjectEmoji(chapter.subject)} {chapter.title}
        </h3>
        <span
          style={{
            backgroundColor: chapter.approved ? 'rgba(0, 158, 115, 0.15)' : 'rgba(230, 159, 0, 0.15)',
            color: chapter.approved ? 'var(--color-teal)' : 'var(--color-orange)',
            border: `1.5px solid ${chapter.approved ? 'var(--color-teal)' : 'var(--color-orange)'}`,
            borderRadius: '4px',
            padding: '2px 8px',
            fontSize: '0.75rem',
            fontWeight: 'bold',
          }}
        >
          {chapter.approved ? 'Approved' : 'Pending'}
        </span>
      </div>

      {/* Metadata Badges */}
      <div style={{ display: 'flex', gap: '8px', flexWrap: 'wrap' }}>
        <span
          style={{
            backgroundColor: 'var(--bg-secondary)',
            border: '1.5px solid var(--text-primary)',
            borderRadius: 'var(--radius-sm)',
            padding: '2px 8px',
            fontSize: '0.8rem',
            fontWeight: 'bold',
          }}
        >
          Class {chapter.class_level}
        </span>
        <span
          style={{
            backgroundColor: 'var(--bg-primary)',
            border: '1.5px dashed var(--border-color)',
            borderRadius: 'var(--radius-sm)',
            padding: '2px 8px',
            fontSize: '0.8rem',
          }}
        >
          {chapter.chunks.length} sections
        </span>
        <span style={{ fontSize: '0.8rem', color: 'var(--text-secondary)', display: 'flex', alignItems: 'center' }}>
          📅 {formattedDate}
        </span>
      </div>

      {/* Share Section */}
      <div
        style={{
          borderTop: '2px dotted var(--border-color)',
          paddingTop: '12px',
          marginTop: '4px',
          display: 'flex',
          justifyContent: 'space-between',
          alignItems: 'center',
        }}
      >
        <div>
          <span style={{ fontSize: '0.8rem', color: 'var(--text-secondary)', display: 'block' }}>
            STUDENT ACCESS CODE:
          </span>
          <span
            style={{
              fontFamily: "'OpenDyslexic', monospace",
              fontWeight: 'bold',
              fontSize: '1.2rem',
              color: 'var(--color-blue)',
              letterSpacing: '1px',
            }}
          >
            {chapter.chapter_id}
          </span>
        </div>

        {/* Action Button Links */}
        <div style={{ display: 'flex', gap: '8px', alignItems: 'center' }}>
          {onDelete && (
            <button
              onClick={() => onDelete(chapter.chapter_id)}
              style={{
                backgroundColor: 'transparent',
                color: 'var(--color-vermillion)',
                border: '1.5px solid var(--color-vermillion)',
                padding: '8px',
                borderRadius: 'var(--radius-sm)',
                cursor: 'pointer',
                fontSize: '0.9rem',
                lineHeight: 1,
              }}
              title="Delete chapter"
            >
              🗑️
            </button>
          )}
          
          <Link
            href={`/teacher/review/${chapter.chapter_id}`}
            style={{
              backgroundColor: 'var(--color-blue)',
              color: '#FFFFFF',
              borderRadius: 'var(--radius-sm)',
              padding: '8px 14px',
              fontSize: '0.85rem',
              fontWeight: 'bold',
              textDecoration: 'none',
              display: 'inline-block',
              textAlign: 'center',
            }}
          >
            Review Chapter
          </Link>
        </div>
      </div>
    </div>
  );
}
