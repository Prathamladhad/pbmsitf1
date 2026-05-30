import React, { useState, useRef } from 'react';

interface UploadPanelProps {
  onStartProcess: (formData: FormData) => void;
  isProcessing: boolean;
}

export default function UploadPanel({ onStartProcess, isProcessing }: UploadPanelProps) {
  const [activeTab, setActiveTab] = useState<'file' | 'paste'>('file');
  
  // Form fields
  const [title, setTitle] = useState('');
  const [file, setFile] = useState<File | null>(null);
  const [pastedText, setPastedText] = useState('');
  const [classLevel, setClassLevel] = useState<number | null>(null);
  const [subject, setSubject] = useState<string | null>(null);
  const [board, setBoard] = useState<string>('NCERT');

  const fileInputRef = useRef<HTMLInputElement>(null);
  const [dragOver, setDragOver] = useState(false);

  const classes = [6, 7, 8, 9, 10];
  const subjects = [
    { id: 'Science', icon: '🔬', name: 'Science' },
    { id: 'Maths', icon: '📐', name: 'Maths' },
    { id: 'Social Science', icon: '🌍', name: 'Social Sci' },
    { id: 'English', icon: '📚', name: 'English' },
    { id: 'Hindi', icon: '✍️', name: 'Hindi' },
  ];
  const boards = ['NCERT', 'SCERT', 'State Board'];

  // Drag and Drop triggers
  const handleDragOver = (e: React.DragEvent) => {
    e.preventDefault();
    setDragOver(true);
  };

  const handleDragLeave = () => {
    setDragOver(false);
  };

  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault();
    setDragOver(false);
    if (e.dataTransfer.files && e.dataTransfer.files.length > 0) {
      const dropped = e.dataTransfer.files[0];
      if (dropped.type === 'application/pdf') {
        setFile(dropped);
        if (!title) {
          setTitle(dropped.name.replace(/\.[^/.]+$/, ''));
        }
      }
    }
  };

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files.length > 0) {
      const selected = e.target.files[0];
      setFile(selected);
      if (!title) {
        setTitle(selected.name.replace(/\.[^/.]+$/, ''));
      }
    }
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (isProcessing) return;
    if (!title.trim() || !classLevel || !subject) return;
    if (activeTab === 'file' && !file) return;
    if (activeTab === 'paste' && !pastedText.trim()) return;

    const formData = new FormData();
    formData.append('title', title.trim());
    formData.append('class_level', classLevel.toString());
    formData.append('subject', subject);
    formData.append('board', board);

    if (activeTab === 'file' && file) {
      formData.append('file', file);
    } else {
      formData.append('text', pastedText.trim());
    }

    onStartProcess(formData);
  };

  const isFormValid =
    title.trim() !== '' &&
    classLevel !== null &&
    subject !== null &&
    (activeTab === 'file' ? file !== null : pastedText.trim() !== '');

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
      }}
    >
      <h2 style={{ marginBottom: '16px', display: 'flex', alignItems: 'center', gap: '8px' }}>
        <span>📤</span> Convert NCERT Chapter
      </h2>

      <form onSubmit={handleSubmit} style={{ display: 'flex', flexDirection: 'column', gap: '20px' }}>
        {/* Title Input */}
        <div style={{ display: 'flex', flexDirection: 'column', gap: '6px' }}>
          <label htmlFor="chapter-title" style={{ fontWeight: 'bold', fontSize: '0.95rem' }}>
            Chapter Title:
          </label>
          <input
            id="chapter-title"
            type="text"
            placeholder="e.g. Chapter 4: Combustion and Flame"
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            disabled={isProcessing}
            style={{
              padding: '10px 14px',
              border: '2px solid var(--border-color)',
              borderRadius: 'var(--radius-sm)',
              backgroundColor: 'var(--bg-primary)',
              fontSize: '1rem',
              color: 'var(--text-primary)',
            }}
            required
          />
        </div>

        {/* Tab Selector */}
        <div style={{ display: 'flex', borderBottom: '2px solid var(--border-color)' }}>
          <button
            type="button"
            onClick={() => setActiveTab('file')}
            disabled={isProcessing}
            style={{
              padding: '10px 20px',
              borderBottom: activeTab === 'file' ? '4px solid var(--color-blue)' : 'none',
              fontWeight: 'bold',
              cursor: 'pointer',
              color: activeTab === 'file' ? 'var(--color-blue)' : 'var(--text-secondary)',
            }}
          >
            📂 Upload PDF File
          </button>
          <button
            type="button"
            onClick={() => setActiveTab('paste')}
            disabled={isProcessing}
            style={{
              padding: '10px 20px',
              borderBottom: activeTab === 'paste' ? '4px solid var(--color-blue)' : 'none',
              fontWeight: 'bold',
              cursor: 'pointer',
              color: activeTab === 'paste' ? 'var(--color-blue)' : 'var(--text-secondary)',
            }}
          >
            📝 Paste Text Passage
          </button>
        </div>

        {/* Tab Contents */}
        {activeTab === 'file' ? (
          <div
            onDragOver={handleDragOver}
            onDragLeave={handleDragLeave}
            onDrop={handleDrop}
            onClick={() => !isProcessing && fileInputRef.current?.click()}
            style={{
              border: dragOver ? '3px dashed var(--color-orange)' : '3px dashed var(--border-color)',
              backgroundColor: dragOver ? 'rgba(230, 159, 0, 0.05)' : 'var(--bg-primary)',
              borderRadius: 'var(--radius-md)',
              padding: '40px 20px',
              textAlign: 'center',
              cursor: isProcessing ? 'default' : 'pointer',
              transition: 'all 0.2s ease',
            }}
          >
            <input
              type="file"
              ref={fileInputRef}
              onChange={handleFileChange}
              accept=".pdf"
              style={{ display: 'none' }}
              disabled={isProcessing}
            />
            <div style={{ fontSize: '2.5rem', marginBottom: '12px' }}>📄</div>
            {file ? (
              <div>
                <p style={{ fontWeight: 'bold', color: 'var(--color-blue)', margin: '0 0 4px 0' }}>
                  {file.name}
                </p>
                <p style={{ fontSize: '0.85rem', color: 'var(--text-secondary)', margin: 0 }}>
                  ({(file.size / 1024 / 1024).toFixed(2)} MB) — Click to replace
                </p>
              </div>
            ) : (
              <div>
                <p style={{ fontWeight: 'bold', margin: '0 0 4px 0' }}>
                  Drop NCERT PDF here or click to browse
                </p>
                <p style={{ fontSize: '0.85rem', color: 'var(--text-secondary)', margin: 0 }}>
                  Only PDF files are processed.
                </p>
              </div>
            )}
          </div>
        ) : (
          <div style={{ display: 'flex', flexDirection: 'column', gap: '6px' }}>
            <label htmlFor="chapter-paste" style={{ fontWeight: 'bold', fontSize: '0.95rem' }}>
              Paste NCERT Prose:
            </label>
            <textarea
              id="chapter-paste"
              rows={8}
              placeholder="Paste text paragraphs here..."
              value={pastedText}
              onChange={(e) => setPastedText(e.target.value)}
              disabled={isProcessing}
              style={{
                padding: '12px',
                border: '2px solid var(--border-color)',
                borderRadius: 'var(--radius-sm)',
                backgroundColor: 'var(--bg-primary)',
                fontSize: '1rem',
                color: 'var(--text-primary)',
                fontFamily: 'inherit',
                resize: 'vertical',
              }}
            />
          </div>
        )}

        {/* Selectors Grid */}
        <div
          style={{
            display: 'grid',
            gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))',
            gap: '20px',
          }}
        >
          {/* Class Level Selector */}
          <div style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
            <span style={{ fontWeight: 'bold', fontSize: '0.95rem' }}>Class Level:</span>
            <div style={{ display: 'flex', gap: '6px', flexWrap: 'wrap' }}>
              {classes.map((cls) => {
                const isActive = classLevel === cls;
                return (
                  <button
                    key={cls}
                    type="button"
                    onClick={() => setClassLevel(cls)}
                    disabled={isProcessing}
                    style={{
                      flex: 1,
                      minWidth: '45px',
                      padding: '8px 4px',
                      borderRadius: 'var(--radius-sm)',
                      border: '2px solid var(--border-color)',
                      backgroundColor: isActive ? 'var(--color-blue)' : 'var(--bg-primary)',
                      color: isActive ? '#FFFFFF' : 'var(--text-primary)',
                      cursor: 'pointer',
                      fontWeight: 'bold',
                      fontSize: '0.9rem',
                      outline: isActive ? '3px solid var(--color-orange)' : 'none',
                    }}
                  >
                    Class {cls}
                  </button>
                );
              })}
            </div>
          </div>

          {/* Subject Selector */}
          <div style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
            <span style={{ fontWeight: 'bold', fontSize: '0.95rem' }}>Subject:</span>
            <div style={{ display: 'flex', gap: '6px', flexWrap: 'wrap' }}>
              {subjects.map((sub) => {
                const isActive = subject === sub.id;
                return (
                  <button
                    key={sub.id}
                    type="button"
                    onClick={() => setSubject(sub.id)}
                    disabled={isProcessing}
                    style={{
                      padding: '8px 10px',
                      borderRadius: 'var(--radius-sm)',
                      border: '2px solid var(--border-color)',
                      backgroundColor: isActive ? 'var(--color-blue)' : 'var(--bg-primary)',
                      color: isActive ? '#FFFFFF' : 'var(--text-primary)',
                      cursor: 'pointer',
                      fontWeight: 'bold',
                      fontSize: '0.85rem',
                      display: 'flex',
                      alignItems: 'center',
                      gap: '4px',
                      outline: isActive ? '3px solid var(--color-orange)' : 'none',
                    }}
                  >
                    <span>{sub.icon}</span> {sub.name}
                  </button>
                );
              })}
            </div>
          </div>

          {/* Board Selector */}
          <div style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
            <span style={{ fontWeight: 'bold', fontSize: '0.95rem' }}>Education Board:</span>
            <div style={{ display: 'flex', gap: '6px', flexWrap: 'wrap' }}>
              {boards.map((bd) => {
                const isActive = board === bd;
                return (
                  <button
                    key={bd}
                    type="button"
                    onClick={() => setBoard(bd)}
                    disabled={isProcessing}
                    style={{
                      flex: 1,
                      padding: '8px 4px',
                      borderRadius: 'var(--radius-sm)',
                      border: '2px solid var(--border-color)',
                      backgroundColor: isActive ? 'var(--color-blue)' : 'var(--bg-primary)',
                      color: isActive ? '#FFFFFF' : 'var(--text-primary)',
                      cursor: 'pointer',
                      fontWeight: 'bold',
                      fontSize: '0.85rem',
                      outline: isActive ? '3px solid var(--color-orange)' : 'none',
                    }}
                  >
                    {bd}
                  </button>
                );
              })}
            </div>
          </div>
        </div>

        {/* Submit Button */}
        <button
          type="submit"
          disabled={!isFormValid || isProcessing}
          style={{
            backgroundColor: isFormValid && !isProcessing ? 'var(--color-teal)' : 'var(--border-color)',
            color: '#FFFFFF',
            border: 'none',
            borderRadius: 'var(--radius-md)',
            padding: '14px 20px',
            fontSize: '1.1rem',
            fontWeight: 'bold',
            cursor: isFormValid && !isProcessing ? 'pointer' : 'default',
            boxShadow: isFormValid && !isProcessing ? 'var(--shadow-md)' : 'none',
            transition: 'all 0.2s ease',
            marginTop: '10px',
          }}
        >
          {isProcessing ? 'Processing Chapter...' : '✨ Transform Chapter'}
        </button>
      </form>
    </div>
  );
}
