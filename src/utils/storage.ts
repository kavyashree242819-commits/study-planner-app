import { Priority, StudyTask, Subject } from '../types/planner';

const SUBJECTS_KEY = 'study_planner_subjects_v1';
const TASKS_KEY = 'study_planner_tasks_v1';
const INITIALIZED_KEY = 'study_planner_initialized_v1';

export const SUBJECT_COLOR_OPTIONS: { label: string; value: string }[] = [
  { label: 'Royal Violet', value: '#6D4AFF' },
  { label: 'Deep Indigo', value: '#4F46E5' },
  { label: 'Soft Amethyst', value: '#9333EA' },
  { label: 'Orchid Plum', value: '#A21CAF' },
  { label: 'Periwinkle', value: '#5B6BE1' },
  { label: 'Slate Violet', value: '#645C84' },
];

export function toLocalDateString(date: Date): string {
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, '0');
  const day = String(date.getDate()).padStart(2, '0');
  return `${year}-${month}-${day}`;
}

export function addDaysToToday(offsetDays: number): string {
  const d = new Date();
  d.setHours(0, 0, 0, 0);
  d.setDate(d.getDate() + offsetDays);
  return toLocalDateString(d);
}

export function generateId(prefix: string): string {
  if (typeof crypto !== 'undefined' && typeof crypto.randomUUID === 'function') {
    return `${prefix}_${crypto.randomUUID().slice(0, 8)}`;
  }
  return `${prefix}_${Date.now().toString(36)}_${Math.random().toString(36).slice(2, 7)}`;
}

function createInitialSeedData(): { subjects: Subject[]; tasks: StudyTask[] } {
  const nowIso = new Date().toISOString();

  const subjects: Subject[] = [
    {
      id: 'sub_cs201',
      name: 'Data Structures & Algorithms',
      code: 'CS 201',
      instructor: 'Prof. Elena Vance',
      credits: 4,
      color: '#6D4AFF',
      createdAt: nowIso,
    },
    {
      id: 'sub_math240',
      name: 'Linear Algebra',
      code: 'MATH 240',
      instructor: 'Dr. Marcus Chen',
      credits: 3,
      color: '#4F46E5',
      createdAt: nowIso,
    },
    {
      id: 'sub_bio115',
      name: 'Molecular Cell Biology',
      code: 'BIO 115',
      instructor: 'Dr. Priya Nair',
      credits: 4,
      color: '#9333EA',
      createdAt: nowIso,
    },
    {
      id: 'sub_hist210',
      name: 'Modern World History',
      code: 'HIST 210',
      instructor: 'Prof. Samuel Brooks',
      credits: 3,
      color: '#5B6BE1',
      createdAt: nowIso,
    },
  ];

  const tasks: StudyTask[] = [
    {
      id: 'tsk_1',
      title: 'Implement Dijkstra shortest-path lab',
      subjectId: 'sub_cs201',
      date: addDaysToToday(0),
      priority: 'high',
      status: 'pending',
      notes: 'Focus on priority queue optimization and edge case tests.',
      createdAt: nowIso,
      updatedAt: nowIso,
    },
    {
      id: 'tsk_2',
      title: 'Review eigenvalues & diagonalization problem set',
      subjectId: 'sub_math240',
      date: addDaysToToday(0),
      priority: 'medium',
      status: 'completed',
      notes: 'Completed exercises 1–14 from Chapter 5.',
      createdAt: nowIso,
      updatedAt: nowIso,
    },
    {
      id: 'tsk_3',
      title: 'Annotate cellular respiration lecture slides',
      subjectId: 'sub_bio115',
      date: addDaysToToday(1),
      priority: 'high',
      status: 'pending',
      notes: 'Prepare summary flashcards for glycolysis and Krebs cycle.',
      createdAt: nowIso,
      updatedAt: nowIso,
    },
    {
      id: 'tsk_4',
      title: 'Draft primary source essay outline',
      subjectId: 'sub_hist210',
      date: addDaysToToday(2),
      priority: 'medium',
      status: 'pending',
      notes: 'Compare three archival excerpts from Week 6 readings.',
      createdAt: nowIso,
      updatedAt: nowIso,
    },
    {
      id: 'tsk_5',
      title: 'Complete binary search tree balancing quiz prep',
      subjectId: 'sub_cs201',
      date: addDaysToToday(-1),
      priority: 'high',
      status: 'completed',
      notes: 'Reviewed AVL rotations and red-black tree invariants.',
      createdAt: nowIso,
      updatedAt: nowIso,
    },
    {
      id: 'tsk_6',
      title: 'Read Chapter 7: Membrane Transport Mechanisms',
      subjectId: 'sub_bio115',
      date: addDaysToToday(4),
      priority: 'low',
      status: 'pending',
      notes: 'Highlight key ion channel diagrams before Friday lab.',
      createdAt: nowIso,
      updatedAt: nowIso,
    },
  ];

  return { subjects, tasks };
}

export interface LoadPlannerResult {
  subjects: Subject[];
  tasks: StudyTask[];
  error: string | null;
}

export function loadPlannerData(): LoadPlannerResult {
  try {
    const isInitialized = window.localStorage.getItem(INITIALIZED_KEY);
    const rawSubjects = window.localStorage.getItem(SUBJECTS_KEY);
    const rawTasks = window.localStorage.getItem(TASKS_KEY);

    if (!isInitialized && !rawSubjects && !rawTasks) {
      const seed = createInitialSeedData();
      window.localStorage.setItem(SUBJECTS_KEY, JSON.stringify(seed.subjects));
      window.localStorage.setItem(TASKS_KEY, JSON.stringify(seed.tasks));
      window.localStorage.setItem(INITIALIZED_KEY, 'true');
      return { subjects: seed.subjects, tasks: seed.tasks, error: null };
    }

    const parsedSubjects: unknown = rawSubjects ? JSON.parse(rawSubjects) : [];
    const parsedTasks: unknown = rawTasks ? JSON.parse(rawTasks) : [];

    if (!Array.isArray(parsedSubjects) || !Array.isArray(parsedTasks)) {
      throw new Error('Stored planner data had an unexpected format.');
    }

    return {
      subjects: parsedSubjects as Subject[],
      tasks: parsedTasks as StudyTask[],
      error: null,
    };
  } catch (err) {
    return {
      subjects: [],
      tasks: [],
      error: err instanceof Error ? err.message : 'Unable to read saved data from browser storage.',
    };
  }
}

export function saveSubjectsToStorage(subjects: Subject[]): { ok: boolean; error?: string } {
  try {
    window.localStorage.setItem(SUBJECTS_KEY, JSON.stringify(subjects));
    window.localStorage.setItem(INITIALIZED_KEY, 'true');
    return { ok: true };
  } catch (err) {
    return {
      ok: false,
      error: err instanceof Error ? err.message : 'Failed to save subjects to browser storage.',
    };
  }
}

export function saveTasksToStorage(tasks: StudyTask[]): { ok: boolean; error?: string } {
  try {
    window.localStorage.setItem(TASKS_KEY, JSON.stringify(tasks));
    window.localStorage.setItem(INITIALIZED_KEY, 'true');
    return { ok: true };
  } catch (err) {
    return {
      ok: false,
      error: err instanceof Error ? err.message : 'Failed to save tasks to browser storage.',
    };
  }
}

export function formatReadableDate(dateStr: string): string {
  if (!dateStr) return 'No date';
  const [y, m, d] = dateStr.split('-').map(Number);
  if (!y || !m || !d) return dateStr;
  const date = new Date(y, m - 1, d);
  return date.toLocaleDateString('en-US', {
    month: 'short',
    day: 'numeric',
    year: 'numeric',
  });
}

export function getRelativeDateLabel(dateStr: string): {
  label: string;
  isOverdue: boolean;
  isToday: boolean;
} {
  const todayStr = addDaysToToday(0);
  const tomorrowStr = addDaysToToday(1);
  const yesterdayStr = addDaysToToday(-1);

  if (dateStr === todayStr) {
    return { label: 'Today', isOverdue: false, isToday: true };
  }
  if (dateStr === tomorrowStr) {
    return { label: 'Tomorrow', isOverdue: false, isToday: false };
  }
  if (dateStr === yesterdayStr) {
    return { label: 'Yesterday', isOverdue: true, isToday: false };
  }
  if (dateStr < todayStr) {
    return { label: formatReadableDate(dateStr), isOverdue: true, isToday: false };
  }
  return { label: formatReadableDate(dateStr), isOverdue: false, isToday: false };
}

export function getScheduleGroupHeading(dateStr: string): {
  heading: string;
  sublabel: string;
  isOverdue: boolean;
} {
  const todayStr = addDaysToToday(0);
  const tomorrowStr = addDaysToToday(1);
  const [y, m, d] = dateStr.split('-').map(Number);
  const dateObj = new Date(y, m - 1, d);
  const fullFormatted = dateObj.toLocaleDateString('en-US', {
    weekday: 'long',
    month: 'short',
    day: 'numeric',
  });

  if (dateStr === todayStr) {
    return { heading: 'Today', sublabel: fullFormatted, isOverdue: false };
  }
  if (dateStr === tomorrowStr) {
    return { heading: 'Tomorrow', sublabel: fullFormatted, isOverdue: false };
  }
  if (dateStr < todayStr) {
    return { heading: fullFormatted, sublabel: 'Past due date', isOverdue: true };
  }
  return { heading: fullFormatted, sublabel: `${y}`, isOverdue: false };
}

export function priorityWeight(priority: Priority): number {
  if (priority === 'high') return 3;
  if (priority === 'medium') return 2;
  return 1;
}

export function formatPriorityLabel(priority: Priority): string {
  return priority.charAt(0).toUpperCase() + priority.slice(1) + ' priority';
}
