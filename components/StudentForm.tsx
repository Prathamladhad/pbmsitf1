'use client';

import React, { useState, useEffect } from 'react';
import styles from './Form.module.css';
import { Student } from '@/lib/types';

interface StudentFormProps {
  student: Student | null;
  onSubmit: (data: Omit<Student, 'id'>) => void;
  onCancel: () => void;
}

export default function StudentForm({ student, onSubmit, onCancel }: StudentFormProps) {
  const [name, setName] = useState('');
  const [age, setAge] = useState<number | ''>('');
  const [profile, setProfile] = useState('');

  useEffect(() => {
    if (student) {
      setTimeout(() => {
        setName(student.name);
        setAge(student.age);
        setProfile(student.profile);
      }, 0);
    } else {
      setTimeout(() => {
        setName('');
        setAge('');
        setProfile('');
      }, 0);
    }
  }, [student]);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!name.trim()) return;
    onSubmit({
      name: name.trim(),
      age: age !== '' ? Number(age) : '',
      profile: profile.trim() || 'General'
    });
  };

  return (
    <form onSubmit={handleSubmit} className={styles.form}>
      <div className={styles.formGroup}>
        <label htmlFor="student-name" className={styles.label}>Student Name:</label>
        <input
          id="student-name"
          type="text"
          className={styles.input}
          value={name}
          onChange={(e) => setName(e.target.value)}
          placeholder="e.g. Alex Johnson"
          required
        />
      </div>
      <div className={styles.formGroup}>
        <label htmlFor="student-age" className={styles.label}>Age:</label>
        <input
          id="student-age"
          type="number"
          min="1"
          max="100"
          className={styles.input}
          value={age}
          onChange={(e) => setAge(e.target.value ? Number(e.target.value) : '')}
          placeholder="e.g. 10"
        />
      </div>
      <div className={styles.formGroup}>
        <label htmlFor="student-profile" className={styles.label}>Learning Profile / Support Group (e.g. ADHD, Dyslexia):</label>
        <input
          id="student-profile"
          type="text"
          className={styles.input}
          value={profile}
          onChange={(e) => setProfile(e.target.value)}
          placeholder="e.g. ADHD, Dyslexia"
        />
      </div>
      <div className={styles.actions}>
        <button type="button" onClick={onCancel} className={styles.cancelBtn}>
          Cancel
        </button>
        <button type="submit" className={styles.submitBtn}>
          {student ? 'Save Changes' : 'Add Student'}
        </button>
      </div>
    </form>
  );
}
