'use client';

import React, { useState } from 'react';
import { useRouter } from 'next/navigation';
import Toast from '@/components/shared/Toast';

export default function LandingPage() {
  const router = useRouter();
  const [chapterCode, setChapterCode] = useState('');
  const [toastMessage, setToastMessage] = useState<string | null>(null);

  const handleStudentSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const cleanCode = chapterCode.trim().toUpperCase();
    
    if (cleanCode.length === 6) {
      router.push(`/student/${cleanCode}`);
    } else {
      setToastMessage('Access code must be exactly 6 alphanumeric characters.');
    }
  };

  return (
    <main
      style={{
        display: 'flex',
        minHeight: '100vh',
        width: '100%',
        flexWrap: 'wrap',
        fontFamily: "'OpenDyslexic', sans-serif",
        color: '#1A1A1A',
        position: 'relative',
        backgroundColor: '#FFFFFF',
      }}
    >
      {/* CSS-Only grid background */}
      <div
        style={{
          position: 'absolute',
          top: 0,
          left: 0,
          right: 0,
          bottom: 0,
          backgroundImage: 'radial-gradient(var(--border-color) 1px, transparent 1px)',
          backgroundSize: '24px 24px',
          opacity: 0.25,
          pointerEvents: 'none',
          zIndex: 0,
        }}
      />

      {/* Header Tagline Overlay */}
      <div
        style={{
          position: 'absolute',
          top: '24px',
          left: '24px',
          zIndex: 10,
        }}
      >
        <h1 style={{ margin: 0, fontSize: '1.8rem', color: 'var(--color-blue)' }}>
          🧠 NeuroAdapt
        </h1>
        <span style={{ fontSize: '0.85rem', color: 'var(--text-secondary)', fontWeight: 'bold' }}>
          Every brain served
        </span>
      </div>

      {/* LEFT SIDE: Teacher Portal */}
      <section
        style={{
          flex: '1 1 350px',
          display: 'flex',
          flexDirection: 'column',
          justifyContent: 'center',
          padding: '80px 48px',
          backgroundColor: 'rgba(254, 250, 240, 0.4)',
          borderRight: '3px solid var(--border-color)',
          zIndex: 1,
          boxSizing: 'border-box',
        }}
      >
        <div style={{ maxWidth: '480px', margin: '0 auto' }}>
          <span style={{ fontSize: '0.85rem', color: 'var(--color-purple)', fontWeight: 'bold', textTransform: 'uppercase' }}>
            For Educators
          </span>
          <h2 style={{ fontSize: '2.2rem', marginTop: '8px', marginBottom: '16px' }}>
            Transform standard textbooks into readable learning guides.
          </h2>
          <p style={{ fontSize: '1rem', color: 'var(--text-secondary)', marginBottom: '32px', lineHeight: '1.6' }}>
            Upload dry, dense school PDFs or paste textbook chapters. Our offline-first AI pipeline will simplify phrasing, separate syllables, extract definitions, and sync text-to-speech.
          </p>
          <button
            onClick={() => router.push('/teacher')}
            style={{
              backgroundColor: 'var(--color-blue)',
              color: '#FFFFFF',
              border: 'none',
              borderRadius: 'var(--radius-md)',
              padding: '16px 32px',
              fontSize: '1.1rem',
              fontWeight: 'bold',
              cursor: 'pointer',
              boxShadow: 'var(--shadow-md)',
              transition: 'transform 0.15s ease',
            }}
            onMouseOver={(e) => (e.currentTarget.style.transform = 'scale(1.02)')}
            onMouseOut={(e) => (e.currentTarget.style.transform = 'scale(1)')}
          >
            Upload Chapter 📤
          </button>
        </div>
      </section>

      {/* RIGHT SIDE: Student Reader */}
      <section
        style={{
          flex: '1 1 350px',
          display: 'flex',
          flexDirection: 'column',
          justifyContent: 'center',
          padding: '80px 48px',
          zIndex: 1,
          boxSizing: 'border-box',
        }}
      >
        <div style={{ maxWidth: '480px', margin: '0 auto', width: '100%' }}>
          <span style={{ fontSize: '0.85rem', color: 'var(--color-orange)', fontWeight: 'bold', textTransform: 'uppercase' }}>
            For Students
          </span>
          <h2 style={{ fontSize: '2.2rem', marginTop: '8px', marginBottom: '16px' }}>
            Start reading with dyslexia-optimized layouts.
          </h2>
          <p style={{ fontSize: '1rem', color: 'var(--text-secondary)', marginBottom: '32px', lineHeight: '1.6' }}>
            Enter the 6-character access code provided by your teacher to read your classroom materials with audio help, reading rulers, and word guides.
          </p>

          <form onSubmit={handleStudentSubmit} style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
            <div style={{ display: 'flex', flexDirection: 'column', gap: '6px' }}>
              <label htmlFor="student-code" style={{ fontWeight: 'bold', fontSize: '0.9rem' }}>
                Enter Chapter Code:
              </label>
              <input
                id="student-code"
                type="text"
                maxLength={6}
                placeholder="e.g. A3B9X2"
                value={chapterCode}
                onChange={(e) => setChapterCode(e.target.value)}
                style={{
                  padding: '16px 20px',
                  border: '3px solid var(--border-color)',
                  borderRadius: 'var(--radius-md)',
                  backgroundColor: 'var(--bg-primary)',
                  fontSize: '1.4rem',
                  fontWeight: 'bold',
                  letterSpacing: '3px',
                  textAlign: 'center',
                  color: 'var(--text-primary)',
                  textTransform: 'uppercase',
                }}
              />
            </div>
            
            <button
              type="submit"
              disabled={chapterCode.trim().length !== 6}
              style={{
                backgroundColor: chapterCode.trim().length === 6 ? 'var(--color-teal)' : 'var(--border-color)',
                color: '#FFFFFF',
                border: 'none',
                borderRadius: 'var(--radius-md)',
                padding: '16px',
                fontSize: '1.1rem',
                fontWeight: 'bold',
                cursor: chapterCode.trim().length === 6 ? 'pointer' : 'default',
                boxShadow: chapterCode.trim().length === 6 ? 'var(--shadow-md)' : 'none',
              }}
            >
              Start Reading ▶
            </button>
          </form>
        </div>
      </section>

      {/* Notification Toast */}
      {toastMessage && (
        <Toast
          message={toastMessage}
          type="error"
          onClose={() => setToastMessage(null)}
        />
      )}
    </main>
  );
}
