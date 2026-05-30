'use client';

import React, { useState } from 'react';
import styles from './Form.module.css';
import { Plus, Check, Edit, Trash2 } from 'lucide-react';
import { Parameter } from '@/lib/types';

interface ParameterManagerProps {
  parameters: Parameter[];
  onAdd: (param: Omit<Parameter, 'id'>) => void;
  onUpdate: (id: string, param: Partial<Parameter>) => void;
  onDelete: (id: string) => void;
  onClose: () => void;
}

export default function ParameterManager({ parameters, onAdd, onUpdate, onDelete, onClose }: ParameterManagerProps) {
  const [editingId, setEditingId] = useState<string | null>(null);
  const [editName, setEditName] = useState('');
  const [editMin, setEditMin] = useState(1);
  const [editMax, setEditMax] = useState(10);

  const [newName, setNewName] = useState('');
  const [newMin, setNewMin] = useState(1);
  const [newMax, setNewMax] = useState(10);

  const handleStartEdit = (param: Parameter) => {
    setEditingId(param.id);
    setEditName(param.name);
    setEditMin(param.min);
    setEditMax(param.max);
  };

  const handleSaveEdit = (id: string) => {
    if (!editName.trim()) return;
    onUpdate(id, {
      name: editName.trim(),
      min: Number(editMin),
      max: Number(editMax)
    });
    setEditingId(null);
  };

  const handleAdd = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newName.trim()) return;
    onAdd({
      name: newName.trim(),
      min: Number(newMin),
      max: Number(newMax)
    });
    setNewName('');
    setNewMin(1);
    setNewMax(10);
  };

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '20px' }}>
      <h3 style={{ borderBottom: '2px solid var(--border-color)', paddingBottom: '5px' }}>Current Parameters</h3>
      
      <div style={{ maxHeight: '250px', overflowY: 'auto', paddingRight: '5px' }}>
        {parameters.length === 0 ? (
          <p style={{ fontStyle: 'italic' }}>No parameters tracked. Add one below!</p>
        ) : (
          parameters.map(p => {
            if (editingId === p.id) {
              return (
                <div key={p.id} className={styles.listItem} style={{ flexDirection: 'column', gap: '10px', alignItems: 'stretch' }}>
                  <div style={{ display: 'flex', gap: '10px', flexWrap: 'wrap' }}>
                    <input
                      type="text"
                      value={editName}
                      onChange={(e) => setEditName(e.target.value)}
                      className={styles.input}
                      style={{ flex: 2, minWidth: '150px' }}
                      placeholder="Parameter Name"
                      aria-label="Edit Name"
                    />
                    <input
                      type="number"
                      value={editMin}
                      onChange={(e) => setEditMin(Number(e.target.value))}
                      className={styles.input}
                      style={{ flex: 1, minWidth: '70px' }}
                      placeholder="Min"
                      aria-label="Edit Min"
                    />
                    <input
                      type="number"
                      value={editMax}
                      onChange={(e) => setEditMax(Number(e.target.value))}
                      className={styles.input}
                      style={{ flex: 1, minWidth: '70px' }}
                      placeholder="Max"
                      aria-label="Edit Max"
                    />
                  </div>
                  <div style={{ display: 'flex', justifyContent: 'flex-end', gap: '8px' }}>
                    <button onClick={() => setEditingId(null)} className={`${styles.listBtn} ${styles.cancelBtn}`} style={{ padding: '4px 12px' }}>
                      Cancel
                    </button>
                    <button onClick={() => handleSaveEdit(p.id)} className={`${styles.listBtn} ${styles.submitBtn}`} style={{ padding: '4px 12px', display: 'flex', alignItems: 'center', gap: '4px' }}>
                      <Check size={16} /> Save
                    </button>
                  </div>
                </div>
              );
            }

            return (
              <div key={p.id} className={styles.listItem}>
                <div className={styles.listInfo}>
                  <span className={styles.listItemName}>{p.name}</span>
                  <span className={styles.listItemRange}>Range: {p.min} to {p.max}</span>
                </div>
                <div className={styles.listActions}>
                  <button
                    onClick={() => handleStartEdit(p)}
                    className={`${styles.listBtn} ${styles.editBtn}`}
                    aria-label={`Edit parameter ${p.name}`}
                  >
                    <Edit size={16} />
                  </button>
                  <button
                    onClick={() => {
                      if (window.confirm(`Are you sure you want to delete parameter "${p.name}"? This will delete all historical scores for this parameter.`)) {
                        onDelete(p.id);
                      }
                    }}
                    className={`${styles.listBtn} ${styles.deleteBtn}`}
                    aria-label={`Delete parameter ${p.name}`}
                  >
                    <Trash2 size={16} />
                  </button>
                </div>
              </div>
            );
          })
        )}
      </div>

      <h3 style={{ borderBottom: '2px solid var(--border-color)', paddingBottom: '5px', marginTop: '10px' }}>Add New Parameter</h3>
      <form onSubmit={handleAdd} style={{ display: 'flex', flexDirection: 'column', gap: '15px' }}>
        <div style={{ display: 'flex', gap: '10px', flexWrap: 'wrap' }}>
          <div className={styles.formGroup} style={{ flex: 2, minWidth: '200px' }}>
            <label htmlFor="new-param-name" className={styles.label} style={{ fontSize: '0.9rem' }}>Parameter Name:</label>
            <input
              id="new-param-name"
              type="text"
              value={newName}
              onChange={(e) => setNewName(e.target.value)}
              placeholder="e.g. Focus, Social, Self-reliance"
              className={styles.input}
              required
            />
          </div>
          <div className={styles.formGroup} style={{ flex: 1, minWidth: '85px' }}>
            <label htmlFor="new-param-min" className={styles.label} style={{ fontSize: '0.9rem' }}>Min Value:</label>
            <input
              id="new-param-min"
              type="number"
              value={newMin}
              onChange={(e) => setNewMin(Number(e.target.value))}
              className={styles.input}
              required
            />
          </div>
          <div className={styles.formGroup} style={{ flex: 1, minWidth: '85px' }}>
            <label htmlFor="new-param-max" className={styles.label} style={{ fontSize: '0.9rem' }}>Max Value:</label>
            <input
              id="new-param-max"
              type="number"
              value={newMax}
              onChange={(e) => setNewMax(Number(e.target.value))}
              className={styles.input}
              required
            />
          </div>
        </div>
        <div style={{ display: 'flex', justifyContent: 'flex-end', marginTop: '5px' }}>
          <button type="submit" className={styles.submitBtn} style={{ display: 'flex', alignItems: 'center', gap: '6px' }}>
            <Plus size={18} /> Add Parameter
          </button>
        </div>
      </form>
    </div>
  );
}
