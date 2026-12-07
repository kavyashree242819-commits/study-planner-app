export type Priority = 'low' | 'medium' | 'high';

export type TaskStatus = 'pending' | 'completed';

export type TaskFilterStatus = 'all' | 'pending' | 'completed';

export type TaskSortBy = 'date-asc' | 'date-desc' | 'priority-desc' | 'newest';

export type ActiveView = 'dashboard' | 'tasks' | 'subjects' | 'schedule';

export interface Subject {
  id: string;
  name: string;
  code: string;
  instructor: string;
  credits: number;
  color: string;
  createdAt: string;
}

export interface StudyTask {
  id: string;
  title: string;
  subjectId: string;
  date: string; // YYYY-MM-DD
  priority: Priority;
  status: TaskStatus;
  notes: string;
  createdAt: string;
  updatedAt: string;
}

export interface ToastMessage {
  id: string;
  type: 'success' | 'error';
  title: string;
  message: string;
}

export interface SubjectInput {
  name: string;
  code: string;
  instructor: string;
  credits: number;
  color: string;
}

export interface TaskInput {
  title: string;
  subjectId: string;
  date: string;
  priority: Priority;
  status: TaskStatus;
  notes: string;
}
