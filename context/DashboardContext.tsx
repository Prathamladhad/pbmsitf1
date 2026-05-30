'use client';

import React, { createContext, useContext, useState, useEffect } from 'react';
import { Student, Parameter, LogEntry } from '@/lib/types';

interface DashboardContextType {
  students: Student[];
  parameters: Parameter[];
  logs: LogEntry[];
  activeStudentId: string | null;
  setActiveStudentId: (id: string | null) => void;
  activeStudent: Student | null;
  activeStudentLogs: LogEntry[];
  isLoaded: boolean;
  addStudent: (student: Omit<Student, 'id'>) => Student;
  updateStudent: (id: string, updatedFields: Partial<Student>) => void;
  deleteStudent: (id: string) => void;
  addParameter: (param: Omit<Parameter, 'id'>) => Parameter;
  updateParameter: (id: string, updatedFields: Partial<Parameter>) => void;
  deleteParameter: (id: string) => void;
  addLog: (log: Omit<LogEntry, 'id'>) => LogEntry;
  updateLog: (id: string, updatedFields: Partial<LogEntry>) => void;
  deleteLog: (id: string) => void;
}

const DashboardContext = createContext<DashboardContextType | null>(null);

const initialStudents: Student[] = [
  { id: 's1', name: 'Alex Johnson', age: 10, profile: 'ADHD' },
  { id: 's2', name: 'Sam Smith', age: 11, profile: 'Dyslexia' },
  { id: 's3', name: 'Charlie Brown', age: 9, profile: 'Dyslexia & ADHD' },
];

const defaultParameters: Parameter[] = [
  { id: 'p1', name: 'Marks', min: 0, max: 100 },
  { id: 'p2', name: 'Class Participation', min: 1, max: 10 },
  { id: 'p3', name: 'Project Completion', min: 1, max: 10 },
  { id: 'p4', name: 'Extracurricular Activities', min: 1, max: 10 },
  { id: 'p5', name: 'Confidence Level', min: 1, max: 10 }
];

const initialLogs: LogEntry[] = [
  // Alex Johnson (ADHD)
  {
    id: 'l1',
    studentId: 's1',
    date: '2026-05-10',
    scores: { p1: 75, p2: 6, p3: 7, p4: 8, p5: 5 },
    attendance: 'Present',
    notes: 'Alex showed great enthusiasm in hands-on activities but struggled to maintain attention during longer lectures. Completed the science module layout successfully.'
  },
  {
    id: 'l2',
    studentId: 's1',
    date: '2026-05-17',
    scores: { p1: 80, p2: 8, p3: 6, p4: 9, p5: 7 },
    attendance: 'Present',
    notes: 'Strong improvements in participation this week. Engaged actively in class debates. Need to break writing instructions into shorter steps.'
  },
  {
    id: 'l3',
    studentId: 's1',
    date: '2026-05-24',
    scores: { p1: 85, p2: 7, p3: 9, p4: 8, p5: 8 },
    attendance: 'Present',
    notes: 'Excellent performance. Focus was highly consistent during collaborative group project work. Expressed proudness of the outcome.'
  },

  // Sam Smith (Dyslexia)
  {
    id: 'l4',
    studentId: 's2',
    date: '2026-05-10',
    scores: { p1: 65, p2: 8, p3: 7, p4: 6, p5: 6 },
    attendance: 'Present',
    notes: 'Sam grasps core concepts very well but has difficulty reading wordy worksheets. Responded very positively to audio explanation.'
  },
  {
    id: 'l5',
    studentId: 's2',
    date: '2026-05-17',
    scores: { p1: 72, p2: 9, p3: 8, p4: 7, p5: 7 },
    attendance: 'Late',
    notes: 'Oral presentations were excellent. Made good progress in spelling using text-to-speech tools on the tablet.'
  },
  {
    id: 'l6',
    studentId: 's2',
    date: '2026-05-24',
    scores: { p1: 80, p2: 9, p3: 9, p4: 8, p5: 8 },
    attendance: 'Present',
    notes: 'Confidence is climbing. Completed the history assignment independently with formatting help. Creative input is impressive.'
  },

  // Charlie Brown (Dyslexia & ADHD)
  {
    id: 'l7',
    studentId: 's3',
    date: '2026-05-10',
    scores: { p1: 60, p2: 5, p3: 6, p4: 8, p5: 4 },
    attendance: 'Present',
    notes: 'Benefited from visual checklists. Became easily distracted during writing, but demonstrated outstanding spatial skills in construction work.'
  },
  {
    id: 'l8',
    studentId: 's3',
    date: '2026-05-17',
    scores: { p1: 68, p2: 7, p3: 7, p4: 9, p5: 6 },
    attendance: 'Present',
    notes: 'Improved focus when lessons were divided into bite-sized segments. High scores in chemistry lab activity.'
  },
  {
    id: 'l9',
    studentId: 's3',
    date: '2026-05-24',
    scores: { p1: 74, p2: 6, p3: 8, p4: 9, p5: 7 },
    attendance: 'Absent',
    notes: 'Remained active and cooperative. Responded well to positive feedback. Still struggles with silent reading times, needs audio guides.'
  }
];

export function DashboardProvider({ children }: { children: React.ReactNode }) {
  const [students, setStudents] = useState<Student[]>([]);
  const [parameters, setParameters] = useState<Parameter[]>([]);
  const [logs, setLogs] = useState<LogEntry[]>([]);
  const [activeStudentId, setActiveStudentId] = useState<string | null>(null);
  const [isLoaded, setIsLoaded] = useState(false);

  // Load from localstorage on mount
  useEffect(() => {
    const storedStudents = localStorage.getItem('teacher_dash_students');
    const storedParameters = localStorage.getItem('teacher_dash_parameters');
    const storedLogs = localStorage.getItem('teacher_dash_logs');

    let loadedStudents = initialStudents;
    let loadedParameters = defaultParameters;
    let loadedLogs = initialLogs;

    if (storedStudents) {
      try {
        loadedStudents = JSON.parse(storedStudents);
      } catch (e) {
        console.error('Error parsing students', e);
      }
    }
    if (storedParameters) {
      try {
        loadedParameters = JSON.parse(storedParameters);
      } catch (e) {
        console.error('Error parsing parameters', e);
      }
    }
    if (storedLogs) {
      try {
        loadedLogs = JSON.parse(storedLogs);
      } catch (e) {
        console.error('Error parsing logs', e);
      }
    }

    setTimeout(() => {
      setStudents(loadedStudents);
      setParameters(loadedParameters);
      setLogs(loadedLogs);

      if (loadedStudents.length > 0) {
        setActiveStudentId(loadedStudents[0].id);
      }
      setIsLoaded(true);
    }, 0);
  }, []);

  // Save to localstorage when state changes
  useEffect(() => {
    if (isLoaded) {
      localStorage.setItem('teacher_dash_students', JSON.stringify(students));
    }
  }, [students, isLoaded]);

  useEffect(() => {
    if (isLoaded) {
      localStorage.setItem('teacher_dash_parameters', JSON.stringify(parameters));
    }
  }, [parameters, isLoaded]);

  useEffect(() => {
    if (isLoaded) {
      localStorage.setItem('teacher_dash_logs', JSON.stringify(logs));
    }
  }, [logs, isLoaded]);

  // Student CRUD Actions
  const addStudent = (student: Omit<Student, 'id'>) => {
    const id = 's_' + Date.now();
    const newStudent = { id, ...student };
    setStudents(prev => [...prev, newStudent]);
    setActiveStudentId(id);
    return newStudent;
  };

  const updateStudent = (id: string, updatedFields: Partial<Student>) => {
    setStudents(prev => prev.map(student => student.id === id ? { ...student, ...updatedFields } : student));
  };

  const deleteStudent = (id: string) => {
    setStudents(prev => {
      const filtered = prev.filter(student => student.id !== id);
      if (activeStudentId === id) {
        setActiveStudentId(filtered.length > 0 ? filtered[0].id : null);
      }
      return filtered;
    });
    // Remove related logs
    setLogs(prev => prev.filter(log => log.studentId !== id));
  };

  // Parameter CRUD Actions
  const addParameter = (param: Omit<Parameter, 'id'>) => {
    const id = 'p_' + Date.now();
    const newParam = { id, ...param, min: Number(param.min), max: Number(param.max) };
    setParameters(prev => [...prev, newParam]);
    return newParam;
  };

  const updateParameter = (id: string, updatedFields: Partial<Parameter>) => {
    setParameters(prev => prev.map(param => param.id === id ? { ...param, ...updatedFields, min: Number(updatedFields.min ?? param.min), max: Number(updatedFields.max ?? param.max) } : param));
  };

  const deleteParameter = (id: string) => {
    setParameters(prev => prev.filter(param => param.id !== id));
    // Clean up parameter scores in existing logs
    setLogs(prev => prev.map(log => {
      const nextScores = { ...log.scores };
      delete nextScores[id];
      return { ...log, scores: nextScores };
    }));
  };

  // Log CRUD Actions
  const addLog = (log: Omit<LogEntry, 'id'>) => {
    const id = 'l_' + Date.now();
    const newLog = { id, ...log } as LogEntry;
    setLogs(prev => [...prev, newLog]);
    return newLog;
  };

  const updateLog = (id: string, updatedFields: Partial<LogEntry>) => {
    setLogs(prev => prev.map(log => log.id === id ? { ...log, ...updatedFields } as LogEntry : log));
  };

  const deleteLog = (id: string) => {
    setLogs(prev => prev.filter(log => log.id !== id));
  };

  const activeStudent = students.find(s => s.id === activeStudentId) || null;
  const activeStudentLogs = logs.filter(log => log.studentId === activeStudentId).sort((a, b) => new Date(a.date).getTime() - new Date(b.date).getTime());

  return (
    <DashboardContext.Provider value={{
      students,
      parameters,
      logs,
      activeStudentId,
      setActiveStudentId,
      activeStudent,
      activeStudentLogs,
      isLoaded,
      addStudent,
      updateStudent,
      deleteStudent,
      addParameter,
      updateParameter,
      deleteParameter,
      addLog,
      updateLog,
      deleteLog
    }}>
      {children}
    </DashboardContext.Provider>
  );
}

export function useDashboard() {
  const context = useContext(DashboardContext);
  if (!context) {
    throw new Error('useDashboard must be used within a DashboardProvider');
  }
  return context;
}
