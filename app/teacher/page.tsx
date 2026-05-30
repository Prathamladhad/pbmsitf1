'use client';

import React, { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { useDashboard } from '@/context/DashboardContext';
import styles from '../page.module.css';

// Components
import UploadPanel from '@/components/teacher/UploadPanel';
import ProcessingStatus from '@/components/teacher/ProcessingStatus';
import ChapterCard from '@/components/teacher/ChapterCard';
import Modal from '@/components/Modal';
import StudentForm from '@/components/StudentForm';
import LogEntryForm from '@/components/LogEntryForm';
import ParameterManager from '@/components/ParameterManager';
import Toast from '@/components/shared/Toast';

// Lib/Hooks
import { api } from '@/lib/api';
import { storage } from '@/lib/storage';
import { ChapterData, ProcessingStatus as StatusType, Student, Parameter, LogEntry } from '@/lib/types';

// Lucide Icons
import {
  Search,
  UserPlus,
  Plus,
  Settings,
  Edit,
  Trash2,
  TrendingUp,
  User,
  CheckSquare,
  Sparkles,
  ClipboardList,
  UploadCloud,
  ChevronRight
} from 'lucide-react';

// Recharts components
import {
  ResponsiveContainer,
  LineChart,
  Line,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  Legend,
  RadarChart,
  PolarGrid,
  PolarAngleAxis,
  PolarRadiusAxis,
  Radar
} from 'recharts';

const CHART_COLORS = [
  '#0072B2', // Safe Blue
  '#E69F00', // Safe Orange
  '#009E73', // Safe Teal
  '#CC79A7', // Safe Purple
  '#D55E00', // Safe Vermillion
  '#56B4E9', // Safe Sky Blue
];

export default function TeacherPortal() {
  const router = useRouter();
  
  // Dashboard tracking state
  const {
    students,
    parameters,
    logs,
    activeStudentId,
    setActiveStudentId,
    activeStudent,
    activeStudentLogs,
    isLoaded: isTrackerLoaded,
    addStudent,
    updateStudent,
    deleteStudent,
    addParameter,
    updateParameter,
    deleteParameter,
    addLog,
    updateLog,
    deleteLog
  } = useDashboard();

  // Tab state: 'converter' (Chapter Converter) or 'tracker' (Student Progress Tracker)
  const [activeTab, setActiveTab] = useState<'converter' | 'tracker'>('converter');

  // Chapter Converter specific state
  const [chapters, setChapters] = useState<ChapterData[]>([]);
  const [isLoadingChapters, setIsLoadingChapters] = useState(true);
  const [toastMsg, setToastMsg] = useState<string | null>(null);
  const [toastType, setToastType] = useState<'success' | 'error' | 'info'>('success');
  const [processingStatus, setProcessingStatus] = useState<StatusType>({
    stage: 'idle',
    progress: 0,
    message: '',
    chunk_current: 0,
    chunk_total: 0,
  });

  // Recharts hydration fixes
  const [mounted, setMounted] = useState(false);

  // Search & Filters (Tracker Dashboard)
  const [searchQuery, setSearchQuery] = useState('');

  // Modals state
  const [isStudentModalOpen, setIsStudentModalOpen] = useState(false);
  const [editingStudent, setEditingStudent] = useState<Student | null>(null);

  const [isLogModalOpen, setIsLogModalOpen] = useState(false);
  const [editingLog, setEditingLog] = useState<LogEntry | null>(null);

  const [isParamModalOpen, setIsParamModalOpen] = useState(false);

  // Chart options
  const [activeParams, setActiveParams] = useState<Record<string, boolean>>({});
  const [selectedLogIds, setSelectedLogIds] = useState<string[]>([]);

  // Attendance states
  const [activeTrackerView, setActiveTrackerView] = useState<'profiles' | 'attendance'>('profiles');
  const [attendanceDate, setAttendanceDate] = useState('');
  const [tempAttendance, setTempAttendance] = useState<Record<string, string>>({});

  const loadChapters = async () => {
    setIsLoadingChapters(true);
    try {
      const data = await api.listChapters();
      setChapters(data);
    } catch (e) {
      console.error('Error loading chapters', e);
      setToastMsg('Could not fetch chapter list.');
      setToastType('error');
    } finally {
      setIsLoadingChapters(false);
    }
  };

  // 1. Initial Load
  useEffect(() => {
    const today = new Date().toISOString().split('T')[0];
    setTimeout(() => {
      setMounted(true);
      setAttendanceDate(today);
      loadChapters();
    }, 0);
  }, []);

  // Sync attendance state when date changes
  useEffect(() => {
    if (!isTrackerLoaded || students.length === 0) return;
    const initialTemp: Record<string, string> = {};
    students.forEach(student => {
      const logOnDate = logs.find(log => log.studentId === student.id && log.date === attendanceDate);
      initialTemp[student.id] = logOnDate ? (logOnDate.attendance || 'Present') : 'Present';
    });
    setTimeout(() => {
      setTempAttendance(initialTemp);
    }, 0);
  }, [attendanceDate, students, logs, isTrackerLoaded]);

  // Sync parameter rendering toggles
  useEffect(() => {
    if (parameters.length > 0) {
      setTimeout(() => {
        setActiveParams(prev => {
          const nextActive = { ...prev };
          parameters.forEach(p => {
            if (nextActive[p.id] === undefined) {
              nextActive[p.id] = true;
            }
          });
          return nextActive;
        });
      }, 0);
    }
  }, [parameters]);

  // Clear selections when active student changes
  useEffect(() => {
    setTimeout(() => {
      setSelectedLogIds([]);
    }, 0);
  }, [activeStudentId]);

  // 2. Chapter processing triggers
  const handleStartProcess = async (formData: FormData) => {
    setProcessingStatus({
      stage: 'extracting',
      progress: 0,
      message: 'Starting conversion...',
      chunk_current: 0,
      chunk_total: 0,
    });

    try {
      const result = await api.processChapter(formData, (statusUpdate) => {
        setProcessingStatus(statusUpdate);
      });

      setToastMsg('Chapter processed successfully!');
      setToastType('success');
      
      // Reload lists and route to review
      await loadChapters();
      
      // Auto navigate to review page
      setTimeout(() => {
        router.push(`/teacher/review/${result.chapter_id}`);
      }, 500);
    } catch (error: any) {
      setToastMsg(error.message || 'Error occurred during processing.');
      setToastType('error');
      setProcessingStatus({
        stage: 'error',
        progress: 0,
        message: error.message || 'Conversion pipeline failed.',
        chunk_current: 0,
        chunk_total: 0,
      });
    }
  };

  const handleDeleteChapter = (id: string) => {
    if (window.confirm('Are you sure you want to delete this chapter? This cannot be undone.')) {
      storage.deleteLocalChapter(id);
      setChapters(prev => prev.filter(c => c.chapter_id !== id));
      setToastMsg('Chapter deleted locally.');
      setToastType('info');
    }
  };

  // 3. Student Tracker Actions
  const handleOpenAddStudent = () => {
    setEditingStudent(null);
    setIsStudentModalOpen(true);
  };

  const handleOpenEditStudent = (student: Student) => {
    setEditingStudent(student);
    setIsStudentModalOpen(true);
  };

  const handleStudentSubmit = (data: Omit<Student, 'id'>) => {
    if (editingStudent) {
      updateStudent(editingStudent.id, data);
      setToastMsg(`Updated student ${data.name}`);
      setToastType('success');
    } else {
      const newStudent = addStudent(data);
      setToastMsg(`Added student ${newStudent.name}`);
      setToastType('success');
    }
    setIsStudentModalOpen(false);
  };

  const handleDeleteActiveStudent = () => {
    if (!activeStudent) return;
    if (window.confirm(`Are you absolutely sure you want to delete student "${activeStudent.name}"? This will delete all historical logs.`)) {
      deleteStudent(activeStudent.id);
      setToastMsg('Student deleted.');
      setToastType('info');
    }
  };

  const handleOpenAddLog = () => {
    setEditingLog(null);
    setIsLogModalOpen(true);
  };

  const handleOpenEditLog = (log: LogEntry) => {
    setEditingLog(log);
    setIsLogModalOpen(true);
  };

  const handleLogSubmit = (data: Omit<LogEntry, 'id'>) => {
    if (editingLog) {
      updateLog(editingLog.id, data);
      setToastMsg('Log entry saved.');
      setToastType('success');
    } else {
      addLog(data);
      setToastMsg('Log entry recorded.');
      setToastType('success');
    }
    setIsLogModalOpen(false);
  };

  const handleTempAttendanceChange = (studentId: string, status: string) => {
    setTempAttendance(prev => ({ ...prev, [studentId]: status }));
  };

  const handleSaveAttendance = () => {
    students.forEach(student => {
      const status = tempAttendance[student.id] || 'Present';
      const existingLog = logs.find(log => log.studentId === student.id && log.date === attendanceDate);

      if (existingLog) {
        updateLog(existingLog.id, { attendance: status });
      } else {
        const defaultScores: Record<string, number> = {};
        parameters.forEach(p => {
          defaultScores[p.id] = Math.round((p.min + p.max) / 2);
        });
        addLog({
          studentId: student.id,
          date: attendanceDate,
          attendance: status,
          scores: defaultScores,
          notes: `Logged via Class Attendance Sheet.`
        });
      }
    });
    setToastMsg('Attendance sheet saved.');
    setToastType('success');
  };

  // Format Recharts variables
  const trendChartData = activeStudentLogs.map(log => {
    const point: any = {
      date: new Date(log.date).toLocaleDateString(undefined, { month: 'short', day: 'numeric' }),
      originalDate: log.date
    };
    parameters.forEach(p => {
      if (log.scores[p.id] !== undefined) {
        point[p.name] = log.scores[p.id];
      }
    });
    return point;
  });

  const lastLog = activeStudentLogs.length > 0 ? activeStudentLogs[activeStudentLogs.length - 1] : null;
  const radarChartData = lastLog ? parameters.map(p => {
    const rawVal = lastLog.scores[p.id] !== undefined ? lastLog.scores[p.id] : p.min;
    const percentage = Math.max(0, Math.min(100, Math.round(((rawVal - p.min) / (p.max - p.min)) * 100))) || 0;
    return {
      subject: p.name,
      value: percentage,
      originalValue: rawVal,
      range: `${p.min}-${p.max}`
    };
  }) : [];

  const logsToCompare = activeStudentLogs.filter(log => selectedLogIds.includes(log.id));
  const compareChartData = parameters.map(p => {
    const point: any = {
      parameterName: p.name,
    };
    logsToCompare.forEach(log => {
      point[log.id] = log.scores[p.id] !== undefined ? log.scores[p.id] : 0;
    });
    return point;
  });

  const totalLogs = activeStudentLogs.length;
  const presentCount = activeStudentLogs.filter(log => log.attendance === 'Present' || !log.attendance).length;
  const lateCount = activeStudentLogs.filter(log => log.attendance === 'Late').length;
  const absentCount = activeStudentLogs.filter(log => log.attendance === 'Absent').length;
  const attendanceRate = totalLogs > 0 ? Math.round(((presentCount + (lateCount * 0.5)) / totalLogs) * 100) : 100;

  // Search filter
  const filteredStudents = students.filter(s => {
    const query = searchQuery.toLowerCase();
    return s.name.toLowerCase().includes(query) || s.profile.toLowerCase().includes(query);
  });

  return (
    <div style={{ display: 'flex', flexDirection: 'column', minHeight: '100vh', fontFamily: "'OpenDyslexic', sans-serif" }}>
      {/* Top Banner Header */}
      <header
        style={{
          backgroundColor: '#FFE5B4',
          borderBottom: '3px solid var(--border-color)',
          padding: '16px 24px',
          display: 'flex',
          justifyContent: 'space-between',
          alignItems: 'center',
          flexWrap: 'wrap',
          gap: '12px'
        }}
      >
        <div>
          <h1 style={{ margin: 0, fontSize: '1.6rem', color: 'var(--text-primary)' }}>
            🧠 NeuroAdapt Teacher Portal
          </h1>
          <span style={{ fontSize: '0.85rem', color: 'var(--text-secondary)' }}>
            Offline-first adaptation & developmental tracking
          </span>
        </div>

        {/* Tab selection */}
        <div style={{ display: 'flex', gap: '8px' }}>
          <button
            onClick={() => setActiveTab('converter')}
            style={{
              padding: '10px 18px',
              borderRadius: 'var(--radius-sm)',
              border: '2px solid var(--text-primary)',
              backgroundColor: activeTab === 'converter' ? 'var(--color-blue)' : 'var(--bg-card)',
              color: activeTab === 'converter' ? '#FFFFFF' : 'var(--text-primary)',
              fontWeight: 'bold',
              cursor: 'pointer',
              outline: activeTab === 'converter' ? '3px solid var(--color-orange)' : 'none',
            }}
          >
            📂 Chapter Converter
          </button>
          <button
            onClick={() => setActiveTab('tracker')}
            style={{
              padding: '10px 18px',
              borderRadius: 'var(--radius-sm)',
              border: '2px solid var(--text-primary)',
              backgroundColor: activeTab === 'tracker' ? 'var(--color-blue)' : 'var(--bg-card)',
              color: activeTab === 'tracker' ? '#FFFFFF' : 'var(--text-primary)',
              fontWeight: 'bold',
              cursor: 'pointer',
              outline: activeTab === 'tracker' ? '3px solid var(--color-orange)' : 'none',
            }}
          >
            📊 Student Progress Tracker
          </button>
        </div>
      </header>

      {/* Main Content Area */}
      <main style={{ flex: 1, padding: '24px', display: 'flex', flexDirection: 'column' }}>
        
        {activeTab === 'converter' ? (
          /* ================= CHAPTER CONVERTER VIEW ================= */
          <div style={{ display: 'flex', flexDirection: 'column', gap: '24px' }}>
            <UploadPanel onStartProcess={handleStartProcess} isProcessing={processingStatus.stage !== 'idle' && processingStatus.stage !== 'complete' && processingStatus.stage !== 'error'} />
            
            {processingStatus.stage !== 'idle' && (
              <ProcessingStatus status={processingStatus} />
            )}

            <section style={{ marginTop: '12px' }}>
              <h2 style={{ marginBottom: '16px', borderBottom: '2px solid var(--border-color)', paddingBottom: '8px' }}>
                📁 Processed Chapters Cache
              </h2>
              {isLoadingChapters ? (
                <p style={{ fontStyle: 'italic' }}>Loading processed chapters...</p>
              ) : chapters.length === 0 ? (
                <div style={{ padding: '40px', border: '3px dashed var(--border-color)', borderRadius: 'var(--radius-md)', textAlign: 'center', backgroundColor: 'var(--bg-card)' }}>
                  <p style={{ margin: 0, fontWeight: 'bold' }}>No NCERT chapters converted yet.</p>
                  <p style={{ margin: '6px 0 0 0', color: 'var(--text-secondary)', fontSize: '0.9rem' }}>Use the upload panel above to simplify your first document.</p>
                </div>
              ) : (
                <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(320px, 1fr))', gap: '20px' }}>
                  {chapters.map((ch) => (
                    <ChapterCard key={ch.chapter_id} chapter={ch} onDelete={handleDeleteChapter} />
                  ))}
                </div>
              )}
            </section>
          </div>
        ) : (
          /* ================= STUDENT TRACKER DASHBOARD VIEW ================= */
          <div className={styles.dashboard} style={{ height: 'auto', minHeight: '650px', border: '3px solid var(--border-color)', borderRadius: 'var(--radius-lg)' }}>
            {/* Sidebar */}
            <aside className={styles.sidebar}>
              <div className={styles.sidebarHeader}>
                <div className={styles.title}>
                  <h2 style={{ fontSize: '1.25rem', margin: 0 }}>Roster</h2>
                  <span className={styles.titleSpan}>ADHD & Dyslexia Tracking</span>
                </div>
                
                {/* View Selector inside sidebar */}
                <div style={{ display: 'flex', gap: '6px', margin: '10px 0' }}>
                  <button
                    onClick={() => setActiveTrackerView('profiles')}
                    className={activeTrackerView === 'profiles' ? `${styles.btn} ${styles.btnPrimary}` : `${styles.btn} ${styles.btnSecondary}`}
                    style={{ flex: 1, padding: '6px', fontSize: '0.8rem' }}
                  >
                    Profiles
                  </button>
                  <button
                    onClick={() => setActiveTrackerView('attendance')}
                    className={activeTrackerView === 'attendance' ? `${styles.btn} ${styles.btnPrimary}` : `${styles.btn} ${styles.btnSecondary}`}
                    style={{ flex: 1, padding: '6px', fontSize: '0.8rem' }}
                  >
                    Attendance
                  </button>
                </div>

                <div style={{ position: 'relative', display: 'flex', alignItems: 'center' }}>
                  <Search size={16} style={{ position: 'absolute', left: '10px', color: 'var(--text-secondary)' }} />
                  <input
                    type="text"
                    placeholder="Search students..."
                    className={styles.searchBox}
                    style={{ paddingLeft: '32px', fontSize: '0.9rem' }}
                    value={searchQuery}
                    onChange={(e) => setSearchQuery(e.target.value)}
                  />
                </div>
              </div>

              {/* Sidebar List */}
              <div className={styles.studentList}>
                {filteredStudents.length === 0 ? (
                  <p style={{ fontStyle: 'italic', padding: '10px' }}>None found.</p>
                ) : (
                  filteredStudents.map(student => (
                    <button
                      key={student.id}
                      className={`${styles.studentCard} ${activeStudentId === student.id && activeTrackerView === 'profiles' ? styles.studentCardActive : ''}`}
                      onClick={() => {
                        setActiveStudentId(student.id);
                        setActiveTrackerView('profiles');
                      }}
                    >
                      <span className={styles.studentName}>{student.name}</span>
                      <div style={{ display: 'flex', gap: '8px', fontSize: '0.75rem', width: '100%' }}>
                        <span>Age: {student.age || 'N/A'}</span>
                        <span className={styles.studentProfileTag}>{student.profile}</span>
                      </div>
                    </button>
                  ))
                )}
              </div>

              <div className={styles.sidebarFooter}>
                <button onClick={handleOpenAddStudent} className={`${styles.btn} ${styles.btnPrimary}`} style={{ width: '100%', padding: '10px' }}>
                  <UserPlus size={16} /> Add Student
                </button>
              </div>
            </aside>

            {/* Main Area */}
            <div className={styles.mainContent} style={{ padding: '20px' }}>
              {activeTrackerView === 'attendance' ? (
                /* Attendance Sheet Grid */
                <section className={styles.sectionCard} style={{ borderLeft: '6px solid var(--color-blue)' }}>
                  <div className={styles.timelineHeader}>
                    <h2 style={{ display: 'flex', alignItems: 'center', gap: '10px', margin: 0, fontSize: '1.4rem' }}>
                      <CheckSquare size={24} color="var(--color-blue)" /> Class Attendance Sheet
                    </h2>
                    <span style={{ fontSize: '0.85rem', color: 'var(--text-secondary)' }}>
                      Log attendance for all active profiles.
                    </span>
                  </div>

                  <div className={styles.formGroup} style={{ maxWidth: '250px', margin: '15px 0' }}>
                    <label className={styles.label}>Select Date:</label>
                    <input
                      type="date"
                      className={styles.searchBox}
                      value={attendanceDate}
                      onChange={(e) => setAttendanceDate(e.target.value)}
                    />
                  </div>

                  <div style={{ display: 'flex', flexDirection: 'column', gap: '10px' }}>
                    {students.length === 0 ? (
                      <p style={{ fontStyle: 'italic' }}>Please register students first.</p>
                    ) : (
                      students.map(student => {
                        const status = tempAttendance[student.id] || 'Present';
                        return (
                          <div key={student.id} className={styles.timelineCard} style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', padding: '10px 20px', flexWrap: 'wrap', gap: '10px' }}>
                            <div>
                              <span style={{ fontWeight: 'bold' }}>{student.name}</span>
                              <span className={styles.studentProfileTag} style={{ marginLeft: '10px' }}>{student.profile}</span>
                            </div>
                            <div style={{ display: 'flex', gap: '6px' }}>
                              {(['Present', 'Late', 'Absent'] as const).map(opt => (
                                <button
                                  key={opt}
                                  onClick={() => handleTempAttendanceChange(student.id, opt)}
                                  className={styles.btn}
                                  style={{
                                    padding: '6px 12px',
                                    fontSize: '0.85rem',
                                    backgroundColor: status === opt
                                      ? opt === 'Present' ? 'var(--color-teal)' : opt === 'Late' ? 'var(--color-orange)' : 'var(--color-purple)'
                                      : 'var(--bg-card)',
                                    color: status === opt ? '#FFFFFF' : 'var(--text-primary)',
                                    border: '1.5px solid var(--text-primary)',
                                  }}
                                >
                                  {opt}
                                </button>
                              ))}
                            </div>
                          </div>
                        );
                      })
                    )}
                  </div>

                  <div style={{ display: 'flex', justifyContent: 'flex-end', marginTop: '16px', borderTop: '2px solid var(--border-color)', paddingTop: '16px' }}>
                    <button onClick={handleSaveAttendance} className={`${styles.btn} ${styles.btnPrimary}`}>
                      Save Attendance
                    </button>
                  </div>
                </section>
              ) : activeStudent ? (
                /* Profile Visualizations */
                <>
                  <section className={styles.sectionCard} style={{ borderLeft: '6px solid var(--color-blue)', marginBottom: '20px' }}>
                    <div className={styles.summaryHeader}>
                      <div>
                        <h2 style={{ fontSize: '1.8rem', margin: 0 }}>{activeStudent.name}</h2>
                        <div className={styles.metaRow} style={{ marginTop: '6px' }}>
                          <span>Age: <strong>{activeStudent.age || 'N/A'}</strong></span>
                          <span>Profile: <strong className={styles.studentProfileTag}>{activeStudent.profile}</strong></span>
                          <span>Attendance: <strong className={styles.studentProfileTag}>{attendanceRate}%</strong></span>
                        </div>
                      </div>

                      <div className={styles.actionButtons} style={{ marginTop: '12px' }}>
                        <button onClick={handleOpenAddLog} className={`${styles.btn} ${styles.btnPrimary}`}>
                          <Plus size={14} /> Log Entry
                        </button>
                        <button onClick={() => setIsParamModalOpen(true)} className={`${styles.btn} ${styles.btnSecondary}`}>
                          <Settings size={14} /> Params
                        </button>
                        <button onClick={() => handleOpenEditStudent(activeStudent)} className={`${styles.btn} ${styles.btnSecondary}`}>
                          <Edit size={12} /> Edit
                        </button>
                        <button onClick={handleDeleteActiveStudent} className={`${styles.btn} ${styles.btnDanger}`}>
                          <Trash2 size={12} /> Delete
                        </button>
                      </div>
                    </div>
                  </section>

                  {/* Recharts Displays */}
                  <div className={styles.chartsGrid}>
                    {/* Line Trend Chart */}
                    <div className={styles.chartCard}>
                      <h3 style={{ fontSize: '1.1rem', margin: '0 0 10px 0', display: 'flex', alignItems: 'center', gap: '6px' }}>
                        <TrendingUp size={18} /> Performance Line Trend
                      </h3>
                      {parameters.length > 0 && (
                        <div className={styles.chartLegendContainer} style={{ display: 'flex', flexWrap: 'wrap', gap: '8px', marginBottom: '10px' }}>
                          {parameters.map((p, idx) => (
                            <label key={p.id} className={styles.legendLabel} style={{ color: CHART_COLORS[idx % CHART_COLORS.length], fontSize: '0.75rem', display: 'flex', alignItems: 'center', gap: '4px' }}>
                              <input
                                type="checkbox"
                                checked={!!activeParams[p.id]}
                                onChange={() => setActiveParams(prev => ({ ...prev, [p.id]: !prev[p.id] }))}
                              />
                              {p.name}
                            </label>
                          ))}
                        </div>
                      )}

                      <div style={{ width: '100%', height: '240px' }}>
                        {mounted && activeStudentLogs.length > 0 ? (
                          <ResponsiveContainer width="100%" height="100%">
                            <LineChart data={trendChartData} margin={{ left: -25, right: 10 }}>
                              <CartesianGrid strokeDasharray="3 3" stroke="var(--border-color)" />
                              <XAxis dataKey="date" style={{ fontSize: '0.75rem' }} />
                              <YAxis style={{ fontSize: '0.75rem' }} />
                              <Tooltip />
                              {parameters.map((p, idx) => {
                                if (!activeParams[p.id]) return null;
                                return (
                                  <Line
                                    key={p.id}
                                    type="monotone"
                                    dataKey={p.name}
                                    stroke={CHART_COLORS[idx % CHART_COLORS.length]}
                                    strokeWidth={3}
                                  />
                                );
                              })}
                            </LineChart>
                          </ResponsiveContainer>
                        ) : (
                          <div style={{ height: '100%', border: '2px dashed var(--border-color)', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: '0.9rem', color: 'var(--text-secondary)' }}>
                            Record multiple entries to track lines.
                          </div>
                        )}
                      </div>
                    </div>

                    {/* radar scale */}
                    <div className={styles.chartCard}>
                      <h3 style={{ fontSize: '1.1rem', margin: '0 0 10px 0', display: 'flex', alignItems: 'center', gap: '6px' }}>
                        <Sparkles size={18} /> Radar Summary Profile
                      </h3>
                      <div style={{ width: '100%', height: '240px' }}>
                        {mounted && lastLog ? (
                          <ResponsiveContainer width="100%" height="100%">
                            <RadarChart cx="50%" cy="50%" outerRadius="70%" data={radarChartData}>
                              <PolarGrid stroke="var(--border-color)" />
                              <PolarAngleAxis dataKey="subject" style={{ fontSize: '0.75rem', fontWeight: 'bold' }} />
                              <PolarRadiusAxis domain={[0, 100]} tick={false} stroke="var(--border-color)" />
                              <Radar
                                name={activeStudent.name}
                                dataKey="value"
                                stroke="var(--color-blue)"
                                fill="var(--color-blue)"
                                fillOpacity={0.3}
                                strokeWidth={2}
                              />
                              <Tooltip />
                            </RadarChart>
                          </ResponsiveContainer>
                        ) : (
                          <div style={{ height: '100%', border: '2px dashed var(--border-color)', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: '0.9rem', color: 'var(--text-secondary)' }}>
                            Record entry to compile radar chart.
                          </div>
                        )}
                      </div>
                    </div>
                  </div>

                  {/* Comparisons Overlay */}
                  {selectedLogIds.length >= 2 && (
                    <section className={styles.compareOverlay} style={{ marginTop: '20px' }}>
                      <div className={styles.compareHeader} style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '10px' }}>
                        <span style={{ fontWeight: 'bold' }}>Comparing {selectedLogIds.length} logs:</span>
                        <button onClick={() => setSelectedLogIds([])} className={`${styles.btn} ${styles.btnSecondary}`} style={{ padding: '4px 8px', fontSize: '0.75rem' }}>
                          Clear
                        </button>
                      </div>
                      <div style={{ height: '240px', backgroundColor: 'var(--bg-card)', padding: '10px', borderRadius: 'var(--radius-sm)', border: '2px solid var(--border-color)' }}>
                        {mounted && (
                          <ResponsiveContainer width="100%" height="100%">
                            <BarChart data={compareChartData}>
                              <CartesianGrid strokeDasharray="3 3" />
                              <XAxis dataKey="parameterName" style={{ fontSize: '0.75rem' }} />
                              <YAxis style={{ fontSize: '0.75rem' }} />
                              <Tooltip />
                              <Legend wrapperStyle={{ fontSize: '0.8rem' }} />
                              {logsToCompare.map((log, idx) => (
                                <Bar
                                  key={log.id}
                                  dataKey={log.id}
                                  name={new Date(log.date).toLocaleDateString(undefined, { month: 'short', day: 'numeric' })}
                                  fill={CHART_COLORS[idx % CHART_COLORS.length]}
                                />
                              ))}
                            </BarChart>
                          </ResponsiveContainer>
                        )}
                      </div>
                    </section>
                  )}

                  {/* Log entries observations list */}
                  <section style={{ marginTop: '24px' }}>
                    <h3 style={{ borderBottom: '2px solid var(--border-color)', paddingBottom: '6px', marginBottom: '12px', display: 'flex', alignItems: 'center', gap: '6px' }}>
                      <ClipboardList size={20} /> Observations Feed
                    </h3>
                    <div style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
                      {activeStudentLogs.length === 0 ? (
                        <p style={{ fontStyle: 'italic' }}>No timeline logs registered.</p>
                      ) : (
                        [...activeStudentLogs].reverse().map(log => (
                          <div key={log.id} className={styles.timelineCard} style={{ display: 'flex', gap: '14px', borderLeft: '4px solid var(--color-blue)' }}>
                            <input
                              type="checkbox"
                              checked={selectedLogIds.includes(log.id)}
                              onChange={() => setSelectedLogIds(prev => prev.includes(log.id) ? prev.filter(id => id !== log.id) : [...prev, log.id])}
                            />
                            <div style={{ flex: 1 }}>
                              <div style={{ display: 'flex', justifyContent: 'space-between', flexWrap: 'wrap' }}>
                                <strong>📅 {log.date}</strong>
                                <span className={styles.studentProfileTag} style={{
                                  backgroundColor: log.attendance === 'Present' ? 'var(--color-teal)' : log.attendance === 'Late' ? 'var(--color-orange)' : 'var(--color-purple)',
                                  color: '#FFFFFF'
                                }}>
                                  {log.attendance}
                                </span>
                              </div>
                              <p style={{ margin: '8px 0 0 0', fontSize: '0.9rem' }}>{log.notes || 'No observation notes recorded.'}</p>
                              
                              <div style={{ display: 'flex', flexWrap: 'wrap', gap: '8px', marginTop: '10px' }}>
                                {Object.entries(log.scores).map(([pId, score]) => {
                                  const name = parameters.find(p => p.id === pId)?.name || pId;
                                  return (
                                    <span key={pId} style={{ fontSize: '0.75rem', backgroundColor: 'var(--bg-secondary)', padding: '2px 6px', borderRadius: '4px' }}>
                                      {name}: <strong>{score}</strong>
                                    </span>
                                  );
                                })}
                              </div>
                            </div>
                            <div style={{ display: 'flex', flexDirection: 'column', gap: '6px', justifyContent: 'center' }}>
                              <button onClick={() => handleOpenEditLog(log)} style={{ background: 'none', border: 'none', cursor: 'pointer', fontSize: '0.95rem' }} title="Edit log entry">
                                ✏️
                              </button>
                              <button onClick={() => deleteLog(log.id)} style={{ background: 'none', border: 'none', cursor: 'pointer', fontSize: '0.95rem' }} title="Delete log entry">
                                🗑️
                              </button>
                            </div>
                          </div>
                        ))
                      )}
                    </div>
                  </section>
                </>
              ) : (
                <p style={{ fontStyle: 'italic', textAlign: 'center' }}>Select a student profile from roster or register a student profile.</p>
              )}
            </div>
          </div>
        )}
      </main>

      {/* TRACKER FORMS MODALS */}
      <Modal isOpen={isStudentModalOpen} onClose={() => setIsStudentModalOpen(false)} title={editingStudent ? 'Edit Student Profile' : 'Add New Student'}>
        <StudentForm student={editingStudent} onSubmit={handleStudentSubmit} onCancel={() => setIsStudentModalOpen(false)} />
      </Modal>

      <Modal isOpen={isLogModalOpen} onClose={() => setIsLogModalOpen(false)} title={editingLog ? 'Modify Observation Log' : 'Create New Observation Log'}>
        {activeStudent && (
          <LogEntryForm entry={editingLog} studentId={activeStudent.id} parameters={parameters} onSubmit={handleLogSubmit} onCancel={() => setIsLogModalOpen(false)} />
        )}
      </Modal>

      <Modal isOpen={isParamModalOpen} onClose={() => setIsParamModalOpen(false)} title="Manage Progress Tracking Parameters">
        <ParameterManager
          parameters={parameters}
          onAdd={addParameter}
          onUpdate={updateParameter}
          onDelete={deleteParameter}
          onClose={() => setIsParamModalOpen(false)}
        />
      </Modal>

      {/* Toast Alert */}
      {toastMsg && (
        <Toast message={toastMsg} type={toastType} onClose={() => setToastMsg(null)} />
      )}
    </div>
  );
}
