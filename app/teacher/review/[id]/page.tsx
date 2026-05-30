'use client';

import React, { useState } from 'react';
import { useRouter } from 'next/navigation';
import Link from 'next/link';

// Components & Hooks
import BeforeAfterView from '@/components/teacher/BeforeAfterView';
import Toast from '@/components/shared/Toast';
import { useChapter } from '@/hooks/useChapter';
import { api } from '@/lib/api';

interface ReviewPageProps {
  params: Promise<{ id: string }>;
}

export default function ReviewChapterPage({ params }: ReviewPageProps) {
  const { id } = React.use(params);
  const router = useRouter();
  
  const { chapter, loading, error, updateChapterLocally } = useChapter(id);
  const [toastMsg, setToastMsg] = useState<string | null>(null);
  const [toastType, setToastType] = useState<'success' | 'error' | 'info'>('success');
  const [isSubmitting, setIsSubmitting] = useState(false);

  const handleSaveChunk = (chunkId: string, updatedText: string) => {
    if (!chapter) return;

    // Update the chunk locally in state/session cache
    const updatedChunks = chapter.chunks.map((c) =>
      c.chunk_id === chunkId ? { ...c, simplified_text: updatedText } : c
    );
    const updatedChapter = { ...chapter, chunks: updatedChunks };
    updateChapterLocally(updatedChapter);
    setToastMsg('Section modified locally. Click approve to commit changes.');
    setToastType('info');
  };

  const handleApprove = async () => {
    if (!chapter) return;
    setIsSubmitting(true);
    try {
      // Send approval to backend api proxy
      const approved = await api.approveChapter(id, { chunks: chapter.chunks });
      updateChapterLocally(approved);
      setToastMsg('Chapter approved and locked for student reading! ✓');
      setToastType('success');
      
      // Return to dashboard after delay
      setTimeout(() => {
        router.push('/teacher');
      }, 1500);
    } catch (err: any) {
      setToastMsg(err.message || 'Error approving chapter.');
      setToastType('error');
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleCopyCode = () => {
    if (!chapter) return;
    navigator.clipboard.writeText(chapter.chapter_id);
    setToastMsg('Access code copied to clipboard!');
    setToastType('success');
  };

  if (loading) {
    return (
      <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', height: '100vh', gap: '16px', fontFamily: "'OpenDyslexic', sans-serif" }}>
        <h2>Loading chapter details...</h2>
      </div>
    );
  }

  if (error || !chapter) {
    return (
      <div style={{ padding: '40px', textAlign: 'center', fontFamily: "'OpenDyslexic', sans-serif" }}>
        <h2 style={{ color: 'var(--color-vermillion)' }}>⚠️ Error Loading Chapter</h2>
        <p style={{ margin: '12px 0 24px 0' }}>{error || 'Chapter details could not be found.'}</p>
        <Link href="/teacher" style={{ textDecoration: 'none', backgroundColor: 'var(--color-blue)', color: '#FFFFFF', padding: '12px 24px', borderRadius: 'var(--radius-md)', fontWeight: 'bold' }}>
          Back to Dashboard
        </Link>
      </div>
    );
  }

  return (
    <div style={{ minHeight: '100vh', display: 'flex', flexDirection: 'column', fontFamily: "'OpenDyslexic', sans-serif" }}>
      {/* Header */}
      <header
        style={{
          backgroundColor: '#FFE5B4',
          borderBottom: '3px solid var(--border-color)',
          padding: '16px 24px',
          display: 'flex',
          justifyContent: 'space-between',
          alignItems: 'center',
          flexWrap: 'wrap',
          gap: '12px',
        }}
      >
        <div>
          <span style={{ fontSize: '0.8rem', color: 'var(--color-blue)', fontWeight: 'bold' }}>
            REVIEW STAGE
          </span>
          <h1 style={{ margin: 0, fontSize: '1.5rem', color: 'var(--text-primary)' }}>
            Review: {chapter.title}
          </h1>
        </div>

        <Link
          href="/teacher"
          style={{
            textDecoration: 'none',
            color: 'var(--text-primary)',
            border: '2px solid var(--text-primary)',
            padding: '8px 16px',
            borderRadius: 'var(--radius-sm)',
            fontWeight: 'bold',
            backgroundColor: 'var(--bg-card)',
          }}
        >
          ← Dashboard
        </Link>
      </header>

      {/* Main Panel */}
      <main style={{ flex: 1, padding: '24px', display: 'flex', flexDirection: 'column', gap: '24px' }}>
        
        {/* Share & Approval Summary */}
        <section
          style={{
            backgroundColor: 'var(--bg-card)',
            border: '3px solid var(--border-color)',
            borderRadius: 'var(--radius-lg)',
            padding: '24px',
            boxShadow: 'var(--shadow-sm)',
            display: 'flex',
            justifyContent: 'space-between',
            alignItems: 'center',
            flexWrap: 'wrap',
            gap: '20px',
          }}
        >
          {/* Share code */}
          <div>
            <span style={{ fontSize: '0.85rem', color: 'var(--text-secondary)', display: 'block', fontWeight: 'bold' }}>
              SHARE CODE FOR STUDENTS:
            </span>
            <div style={{ display: 'flex', alignItems: 'center', gap: '10px', marginTop: '6px' }}>
              <span
                style={{
                  fontFamily: "'OpenDyslexic', monospace",
                  fontSize: '2rem',
                  fontWeight: 'bold',
                  color: 'var(--color-blue)',
                  letterSpacing: '2px',
                  backgroundColor: 'var(--bg-primary)',
                  padding: '4px 16px',
                  borderRadius: 'var(--radius-sm)',
                  border: '2px solid var(--border-color)',
                }}
              >
                {chapter.chapter_id}
              </span>
              <button
                onClick={handleCopyCode}
                style={{
                  backgroundColor: 'transparent',
                  border: '2px solid var(--color-blue)',
                  color: 'var(--color-blue)',
                  borderRadius: 'var(--radius-sm)',
                  padding: '10px 16px',
                  fontWeight: 'bold',
                  cursor: 'pointer',
                  fontSize: '0.9rem',
                }}
              >
                📋 Copy Code
              </button>
            </div>
          </div>

          {/* Action buttons */}
          <div style={{ display: 'flex', gap: '12px', alignItems: 'center' }}>
            {chapter.approved ? (
              <div
                style={{
                  backgroundColor: 'rgba(0, 158, 115, 0.12)',
                  border: '2px solid var(--color-teal)',
                  borderRadius: 'var(--radius-sm)',
                  padding: '12px 24px',
                  color: 'var(--color-teal)',
                  fontWeight: 'bold',
                  fontSize: '1.05rem',
                }}
              >
                ✓ Chapter Approved & Active
              </div>
            ) : (
              <button
                onClick={handleApprove}
                disabled={isSubmitting}
                style={{
                  backgroundColor: 'var(--color-teal)',
                  color: '#FFFFFF',
                  border: 'none',
                  borderRadius: 'var(--radius-md)',
                  padding: '14px 32px',
                  fontSize: '1.1rem',
                  fontWeight: 'bold',
                  cursor: isSubmitting ? 'default' : 'pointer',
                  boxShadow: 'var(--shadow-md)',
                  opacity: isSubmitting ? 0.7 : 1,
                }}
              >
                {isSubmitting ? 'Approving...' : 'Publish & Approve Chapter ✓'}
              </button>
            )}
          </div>
        </section>

        {/* Side-by-Side Review Workspace */}
        <section>
          <BeforeAfterView chunks={chapter.chunks} onSaveChunk={handleSaveChunk} />
        </section>
      </main>

      {/* Notifications */}
      {toastMsg && (
        <Toast message={toastMsg} type={toastType} onClose={() => setToastMsg(null)} />
      )}
    </div>
  );
}
