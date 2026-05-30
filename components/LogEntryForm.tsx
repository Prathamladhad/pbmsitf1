'use client';

import React, { useState, useEffect } from 'react';
import styles from './Form.module.css';
import { Parameter, LogEntry } from '@/lib/types';

interface LogEntryFormProps {
  entry: LogEntry | null;
  studentId: string;
  parameters: Parameter[];
  onSubmit: (data: Omit<LogEntry, 'id'>) => void;
  onCancel: () => void;
}

export default function LogEntryForm({ entry, studentId, parameters, onSubmit, onCancel }: LogEntryFormProps) {
  const [date, setDate] = useState('');
  const [attendance, setAttendance] = useState('Present');
  const [scores, setScores] = useState<Record<string, number>>({});
  const [notes, setNotes] = useState('');

  useEffect(() => {
    if (entry) {
      setTimeout(() => {
        setDate(entry.date);
        setAttendance(entry.attendance || 'Present');
        setScores(entry.scores || {});
        setNotes(entry.notes || '');
      }, 0);
    } else {
      const defaultDate = new Date().toISOString().split('T')[0];
      const initialScores: Record<string, number> = {};
      parameters.forEach(p => {
        initialScores[p.id] = Math.round((p.min + p.max) / 2);
      });
      setTimeout(() => {
        setDate(defaultDate);
        setAttendance('Present');
        setNotes('');
        setScores(initialScores);
      }, 0);
    }
  }, [entry, parameters]);

  const handleScoreChange = (paramId: string, value: number) => {
    setScores(prev => ({
      ...prev,
      [paramId]: value
    }));
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    onSubmit({
      studentId,
      date,
      attendance,
      scores,
      notes: notes.trim()
    });
  };

  return (
    <form onSubmit={handleSubmit} className={styles.form}>
      <div className={styles.formGroup}>
        <label htmlFor="log-date" className={styles.label}>Entry Date:</label>
        <input
          id="log-date"
          type="date"
          className={styles.input}
          value={date}
          onChange={(e) => setDate(e.target.value)}
          required
        />
      </div>

      <div className={styles.formGroup}>
        <label htmlFor="log-attendance" className={styles.label}>Attendance Status:</label>
        <select
          id="log-attendance"
          className={styles.select}
          value={attendance}
          onChange={(e) => setAttendance(e.target.value)}
          required
        >
          <option value="Present">Present</option>
          <option value="Late">Late (Tardy)</option>
          <option value="Absent">Absent</option>
        </select>
      </div>

      <div style={{ display: 'flex', flexDirection: 'column', gap: '20px', margin: '10px 0' }}>
        <h3 style={{ borderBottom: '2px solid var(--border-color)', paddingBottom: '5px' }}>Parameter Scores</h3>
        {parameters.length === 0 ? (
          <p style={{ fontStyle: 'italic' }}>No active parameters to track. Please add parameters first.</p>
        ) : (
          parameters.map(p => {
            const val = scores[p.id] !== undefined ? scores[p.id] : Math.round((p.min + p.max) / 2);
            return (
              <div key={p.id} className={styles.formGroup} style={{ border: '2px dashed var(--border-color)', padding: '15px', borderRadius: 'var(--radius-sm)', backgroundColor: 'rgba(254, 250, 240, 0.5)' }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                  <label htmlFor={`score-${p.id}`} className={styles.label}>{p.name}:</label>
                  <span style={{ fontWeight: 'bold', fontSize: '1.2rem', backgroundColor: 'var(--bg-secondary)', padding: '2px 8px', borderRadius: '4px' }}>
                    {val} <span style={{ fontSize: '0.8rem', fontWeight: 'normal' }}>({p.min}-{p.max})</span>
                  </span>
                </div>
                <div style={{ display: 'flex', gap: '15px', alignItems: 'center' }}>
                  <input
                    id={`score-slider-${p.id}`}
                    type="range"
                    min={p.min}
                    max={p.max}
                    value={val}
                    onChange={(e) => handleScoreChange(p.id, Number(e.target.value))}
                    style={{ flexGrow: 1, height: '8px', accentColor: 'var(--color-blue)', cursor: 'pointer' }}
                  />
                  <input
                    id={`score-${p.id}`}
                    type="number"
                    min={p.min}
                    max={p.max}
                    value={val}
                    onChange={(e) => handleScoreChange(p.id, Number(e.target.value))}
                    className={styles.input}
                    style={{ width: '80px', padding: '6px' }}
                  />
                </div>
              </div>
            );
          })
        )}
      </div>

      <div className={styles.formGroup}>
        <label htmlFor="log-notes" className={styles.label}>Teacher&apos;s Notes (Optional):</label>
        <textarea
          id="log-notes"
          className={styles.textarea}
          value={notes}
          onChange={(e) => setNotes(e.target.value)}
          placeholder="Write observations about behavior, achievements, or accommodations used..."
        />
      </div>

      <div className={styles.actions}>
        <button type="button" onClick={onCancel} className={styles.cancelBtn}>
          Cancel
        </button>
        <button type="submit" disabled={parameters.length === 0} className={styles.submitBtn} style={{ opacity: parameters.length === 0 ? 0.6 : 1 }}>
          {entry ? 'Save Log Entry' : 'Log New Entry'}
        </button>
      </div>
    </form>
  );
}
