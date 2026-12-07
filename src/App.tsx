import {
  AlertCircle,
  BookOpen,
  Calendar,
  CheckSquare,
  LayoutDashboard,
  Menu,
  Plus,
  X,
} from 'lucide-react';
import { useCallback, useEffect, useRef, useState } from 'react';
import { ConfirmModal } from './components/ConfirmModal';
import { DashboardView } from './components/DashboardView';
import { ScheduleView } from './components/ScheduleView';
import { SubjectModal } from './components/SubjectModal';
import { SubjectsView } from './components/SubjectsView';
import { TaskModal } from './components/TaskModal';
import { TasksView } from './components/TasksView';
import { ToastContainer } from './components/ToastContainer';
import {
  ActiveView,
  Priority,
  StudyTask,
  Subject,
  SubjectInput,
  TaskFilterStatus,
  TaskInput,
  TaskSortBy,
  TaskStatus,
  ToastMessage,
} from './types/planner';
import {
  generateId,
  loadPlannerData,
  saveSubjectsToStorage,
  saveTasksToStorage,
} from './utils/storage';

const VIEW_LABELS: Record<ActiveView, { title: string; subtitle: string }> = {
  dashboard: {
    title: 'Dashboard',
    subtitle: 'Overview of your subjects, pending workload, and overall study progress.',
  },
  tasks: {
    title: 'Study Tasks',
    subtitle: 'Search, filter, prioritize, and manage your assignments and study sessions.',
  },
  subjects: {
    title: 'Subjects',
    subtitle: 'Manage your college courses, instructors, and per-subject completion.',
  },
  schedule: {
    title: 'Study Schedule',
    subtitle: 'Chronological timeline of upcoming and overdue study activities by date.',
  },
};

export default function App() {
  const [subjects, setSubjects] = useState<Subject[]>([]);
  const [tasks, setTasks] = useState<StudyTask[]>([]);
  const [storageError, setStorageError] = useState<string | null>(null);
  const [activeView, setActiveView] = useState<ActiveView>('dashboard');
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  // Tasks filters & search
  const [searchQuery, setSearchQuery] = useState('');
  const [statusFilter, setStatusFilter] = useState<TaskFilterStatus>('all');
  const [subjectFilter, setSubjectFilter] = useState<string>('all');
  const [priorityFilter, setPriorityFilter] = useState<Priority | 'all'>('all');
  const [sortBy, setSortBy] = useState<TaskSortBy>('date-asc');

  // Modals
  const [subjectModalOpen, setSubjectModalOpen] = useState(false);
  const [editingSubject, setEditingSubject] = useState<Subject | null>(null);

  const [taskModalOpen, setTaskModalOpen] = useState(false);
  const [editingTask, setEditingTask] = useState<StudyTask | null>(null);
  const [taskDefaultDate, setTaskDefaultDate] = useState<string | undefined>(undefined);
  const [taskDefaultSubjectId, setTaskDefaultSubjectId] = useState<string | undefined>(undefined);

  const [confirmState, setConfirmState] = useState<{
    type: 'subject' | 'task';
    itemId: string;
    title: string;
    description: string;
    confirmLabel: string;
  } | null>(null);

  // Toast messages
  const [toasts, setToasts] = useState<ToastMessage[]>([]);
  const toastTimers = useRef<Map<string, number>>(new Map());

  const dismissToast = useCallback((id: string) => {
    const timer = toastTimers.current.get(id);
    if (timer) {
      window.clearTimeout(timer);
      toastTimers.current.delete(id);
    }
    setToasts((prev) => prev.filter((t) => t.id !== id));
  }, []);

  const showToast = useCallback(
    (type: 'success' | 'error', title: string, message: string) => {
      const id = generateId('toast');
      setToasts((prev) => [...prev.slice(-3), { id, type, title, message }]);
      const timer = window.setTimeout(() => {
        dismissToast(id);
      }, 4000);
      toastTimers.current.set(id, timer);
    },
    [dismissToast]
  );

  // Load initial data from localStorage
  useEffect(() => {
    const result = loadPlannerData();
    setSubjects(result.subjects);
    setTasks(result.tasks);
    if (result.error) {
      setStorageError(result.error);
    }
  }, []);

  // Cleanup toast timers on unmount
  useEffect(() => {
    const timers = toastTimers.current;
    return () => {
      timers.forEach((timer) => window.clearTimeout(timer));
      timers.clear();
    };
  }, []);

  const persistSubjects = (nextSubjects: Subject[]): boolean => {
    const res = saveSubjectsToStorage(nextSubjects);
    if (!res.ok) {
      showToast('error', 'Storage Error', res.error || 'Could not save subjects to localStorage.');
      return false;
    }
    setSubjects(nextSubjects);
    return true;
  };

  const persistTasks = (nextTasks: StudyTask[]): boolean => {
    const res = saveTasksToStorage(nextTasks);
    if (!res.ok) {
      showToast('error', 'Storage Error', res.error || 'Could not save tasks to localStorage.');
      return false;
    }
    setTasks(nextTasks);
    return true;
  };

  // Subject CRUD Handlers
  const handleOpenNewSubject = () => {
    setEditingSubject(null);
    setSubjectModalOpen(true);
  };

  const handleOpenEditSubject = (subject: Subject) => {
    setEditingSubject(subject);
    setSubjectModalOpen(true);
  };

  const handleSaveSubject = (input: SubjectInput, editingId?: string) => {
    if (editingId) {
      const nextSubjects = subjects.map((s) =>
        s.id === editingId
          ? {
              ...s,
              name: input.name,
              code: input.code,
              instructor: input.instructor,
              credits: input.credits,
              color: input.color,
            }
          : s
      );
      if (persistSubjects(nextSubjects)) {
        setSubjectModalOpen(false);
        setEditingSubject(null);
        showToast('success', 'Subject updated', `"${input.name}" details were saved.`);
      }
    } else {
      const newSubject: Subject = {
        id: generateId('sub'),
        name: input.name,
        code: input.code,
        instructor: input.instructor,
        credits: input.credits,
        color: input.color,
        createdAt: new Date().toISOString(),
      };
      const nextSubjects = [...subjects, newSubject];
      if (persistSubjects(nextSubjects)) {
        setSubjectModalOpen(false);
        showToast('success', 'Subject added', `"${newSubject.name}" was added to your courses.`);
      }
    }
  };

  const handleRequestDeleteSubject = (subject: Subject) => {
    const linkedTaskCount = tasks.filter((t) => t.subjectId === subject.id).length;
    const taskWarning =
      linkedTaskCount > 0
        ? ` This will also permanently remove ${linkedTaskCount} ${
            linkedTaskCount === 1 ? 'study task' : 'study tasks'
          } assigned to this subject.`
        : '';

    setConfirmState({
      type: 'subject',
      itemId: subject.id,
      title: `Delete "${subject.name}"?`,
      description: `Are you sure you want to delete ${subject.code} — ${subject.name}?${taskWarning}`,
      confirmLabel: 'Delete Subject',
    });
  };

  // Task CRUD Handlers
  const handleOpenNewTask = (options?: { date?: string; subjectId?: string }) => {
    setEditingTask(null);
    setTaskDefaultDate(options?.date);
    setTaskDefaultSubjectId(options?.subjectId);
    setTaskModalOpen(true);
  };

  const handleOpenEditTask = (task: StudyTask) => {
    setEditingTask(task);
    setTaskDefaultDate(undefined);
    setTaskDefaultSubjectId(undefined);
    setTaskModalOpen(true);
  };

  const handleSaveTask = (input: TaskInput, editingId?: string) => {
    const nowIso = new Date().toISOString();
    if (editingId) {
      const nextTasks = tasks.map((t) =>
        t.id === editingId
          ? {
              ...t,
              title: input.title,
              subjectId: input.subjectId,
              date: input.date,
              priority: input.priority,
              status: input.status,
              notes: input.notes,
              updatedAt: nowIso,
            }
          : t
      );
      if (persistTasks(nextTasks)) {
        setTaskModalOpen(false);
        setEditingTask(null);
        showToast('success', 'Task updated', `"${input.title}" has been updated.`);
      }
    } else {
      const newTask: StudyTask = {
        id: generateId('tsk'),
        title: input.title,
        subjectId: input.subjectId,
        date: input.date,
        priority: input.priority,
        status: 'pending',
        notes: input.notes,
        createdAt: nowIso,
        updatedAt: nowIso,
      };
      const nextTasks = [...tasks, newTask];
      if (persistTasks(nextTasks)) {
        setTaskModalOpen(false);
        showToast('success', 'Task created', `"${newTask.title}" was added to your schedule.`);
      }
    }
  };

  const handleToggleTaskStatus = (taskId: string) => {
    const target = tasks.find((t) => t.id === taskId);
    if (!target) return;

    const nextStatus: TaskStatus = target.status === 'completed' ? 'pending' : 'completed';
    const nextTasks = tasks.map((t) =>
      t.id === taskId
        ? {
            ...t,
            status: nextStatus,
            updatedAt: new Date().toISOString(),
          }
        : t
    );

    if (persistTasks(nextTasks)) {
      showToast(
        'success',
        nextStatus === 'completed' ? 'Task completed' : 'Task reopened',
        `"${target.title}" marked as ${nextStatus}.`
      );
    }
  };

  const handleRequestDeleteTask = (task: StudyTask) => {
    setConfirmState({
      type: 'task',
      itemId: task.id,
      title: 'Delete study task?',
      description: `Are you sure you want to delete "${task.title}"? This action cannot be undone.`,
      confirmLabel: 'Delete Task',
    });
  };

  const handleConfirmDelete = () => {
    if (!confirmState) return;

    if (confirmState.type === 'subject') {
      const subject = subjects.find((s) => s.id === confirmState.itemId);
      const nextSubjects = subjects.filter((s) => s.id !== confirmState.itemId);
      const nextTasks = tasks.filter((t) => t.subjectId !== confirmState.itemId);

      const subjSaved = persistSubjects(nextSubjects);
      const tasksSaved = persistTasks(nextTasks);

      if (subjSaved && tasksSaved) {
        if (subjectFilter === confirmState.itemId) {
          setSubjectFilter('all');
        }
        showToast(
          'success',
          'Subject deleted',
          `"${subject?.name || 'Subject'}" and its linked tasks were removed.`
        );
      }
    } else {
      const task = tasks.find((t) => t.id === confirmState.itemId);
      const nextTasks = tasks.filter((t) => t.id !== confirmState.itemId);
      if (persistTasks(nextTasks)) {
        showToast('success', 'Task deleted', `"${task?.title || 'Task'}" was deleted.`);
      }
    }

    setConfirmState(null);
  };

  const handleSelectSubjectTasks = (subjectId: string) => {
    setSubjectFilter(subjectId);
    setStatusFilter('all');
    setActiveView('tasks');
  };

  const handleNavigate = (view: ActiveView) => {
    setActiveView(view);
    setMobileMenuOpen(false);
  };

  // Summary counts for sidebar
  const pendingCount = tasks.filter((t) => t.status === 'pending').length;
  const completedCount = tasks.filter((t) => t.status === 'completed').length;
  const progressPercent =
    tasks.length > 0 ? Math.round((completedCount / tasks.length) * 100) : 0;

  const navItems: {
    id: ActiveView;
    label: string;
    icon: typeof LayoutDashboard;
    count?: number;
  }[] = [
    { id: 'dashboard', label: 'Dashboard', icon: LayoutDashboard },
    { id: 'tasks', label: 'Tasks', icon: CheckSquare, count: pendingCount },
    { id: 'subjects', label: 'Subjects', icon: BookOpen, count: subjects.length },
    { id: 'schedule', label: 'Schedule', icon: Calendar },
  ];

  const currentMeta = VIEW_LABELS[activeView];

  const SidebarContent = (
    <div className="flex h-full flex-col justify-between bg-white border-r border-[#E6E1F2]">
      <div>
        {/* Brand Wordmark */}
        <div className="flex h-16 items-center justify-between px-5 border-b border-[#EFEBF7]">
          <button
            type="button"
            onClick={() => handleNavigate('dashboard')}
            className="flex items-center gap-2.5 text-left whitespace-nowrap shrink-0"
          >
            <span className="flex h-7 w-7 items-center justify-center rounded-lg bg-[#6D4AFF] text-white">
              <BookOpen className="h-4 w-4" aria-hidden="true" />
            </span>
            <span className="font-[family-name:var(--font-display)] text-base font-bold tracking-tight text-[#181622]">
              Study Planner
            </span>
          </button>

          <button
            type="button"
            onClick={() => setMobileMenuOpen(false)}
            aria-label="Close navigation menu"
            className="lg:hidden rounded-lg p-1.5 text-[#5B5670] hover:bg-[#F4F1FA] hover:text-[#181622]"
          >
            <X className="h-4.5 w-4.5" aria-hidden="true" />
          </button>
        </div>

        {/* Navigation Links */}
        <nav aria-label="Primary navigation" className="p-3 space-y-1">
          {navItems.map((item) => {
            const Icon = item.icon;
            const isActive = activeView === item.id;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => handleNavigate(item.id)}
                aria-current={isActive ? 'page' : undefined}
                className={`flex w-full items-center justify-between rounded-lg px-3.5 py-2.5 text-sm font-medium transition-colors whitespace-nowrap ${
                  isActive
                    ? 'bg-[#F3EEFF] text-[#5B38E8]'
                    : 'text-[#4A455E] hover:bg-[#F8F6FC] hover:text-[#181622]'
                }`}
              >
                <span className="flex items-center gap-3">
                  <Icon
                    className={`h-4 w-4 shrink-0 ${
                      isActive ? 'text-[#6D4AFF]' : 'text-[#7C7596]'
                    }`}
                    aria-hidden="true"
                  />
                  <span>{item.label}</span>
                </span>
                {typeof item.count === 'number' && (
                  <span
                    className={`text-xs font-mono tabular-nums ${
                      isActive ? 'text-[#5B38E8] font-semibold' : 'text-[#857EA0]'
                    }`}
                  >
                    {item.count}
                  </span>
                )}
              </button>
            );
          })}
        </nav>
      </div>

      {/* Sidebar Footer Study Progress Summary */}
      <div className="p-4 border-t border-[#EFEBF7] bg-[#FCFBFE]">
        <div className="flex items-center justify-between text-xs">
          <span className="font-medium text-[#4A455E]">Overall Progress</span>
          <span className="font-mono font-semibold text-[#6D4AFF] tabular-nums">
            {progressPercent}%
          </span>
        </div>
        <div
          className="mt-2 h-1.5 w-full overflow-hidden rounded-full bg-[#EAE4F8]"
          role="progressbar"
          aria-valuenow={progressPercent}
          aria-valuemin={0}
          aria-valuemax={100}
          aria-label="Overall semester task progress"
        >
          <div
            className="h-full rounded-full bg-[#6D4AFF] transition-all duration-300"
            style={{ width: `${progressPercent}%` }}
          />
        </div>
        <p className="mt-2 text-[11px] text-[#6E6885] tabular-nums">
          {completedCount} of {tasks.length} tasks completed
        </p>
      </div>
    </div>
  );

  return (
    <div className="min-h-screen bg-[#FAFAFC] text-[#181622] flex">
      {/* Desktop Fixed Sidebar */}
      <aside className="hidden lg:block w-64 shrink-0 sticky top-0 h-screen">
        {SidebarContent}
      </aside>

      {/* Mobile Navigation Drawer */}
      {mobileMenuOpen && (
        <div className="fixed inset-0 z-40 lg:hidden flex">
          <div
            className="fixed inset-0 bg-[#181622]/40 backdrop-blur-[1px]"
            onClick={() => setMobileMenuOpen(false)}
            aria-hidden="true"
          />
          <aside className="relative z-50 w-68 max-w-[82vw] h-full">{SidebarContent}</aside>
        </div>
      )}

      {/* Main Workspace */}
      <div className="flex-1 min-w-0 flex flex-col">
        {/* Top Bar Contract: Breadcrumb on left, 1 primary CTA on right */}
        <header className="sticky top-0 z-30 h-16 bg-white/95 backdrop-blur-xs border-b border-[#E6E1F2] px-4 sm:px-6 lg:px-8 flex items-center justify-between gap-4">
          <div className="flex items-center gap-3 min-w-0">
            <button
              type="button"
              onClick={() => setMobileMenuOpen(true)}
              aria-label="Open navigation menu"
              className="lg:hidden rounded-lg p-2 text-[#4A455E] hover:bg-[#F4F1FA] hover:text-[#181622] transition-colors shrink-0"
            >
              <Menu className="h-5 w-5" aria-hidden="true" />
            </button>

            <div className="flex items-center gap-2 text-sm min-w-0 truncate">
              <span className="hidden sm:inline text-[#6E6885] whitespace-nowrap">
                Study Planner
              </span>
              <span className="hidden sm:inline text-[#C4BBD9]" aria-hidden="true">
                /
              </span>
              <span className="font-semibold text-[#181622] truncate">{currentMeta.title}</span>
            </div>
          </div>

          <div className="flex items-center gap-2.5 shrink-0">
            <button
              type="button"
              onClick={() => handleOpenNewTask()}
              className="inline-flex items-center gap-1.5 rounded-lg bg-[#6D4AFF] px-4 py-2 text-xs sm:text-sm font-medium text-white hover:bg-[#5B38E8] transition-colors whitespace-nowrap shrink-0"
            >
              <Plus className="h-4 w-4" aria-hidden="true" />
              <span>Add Task</span>
            </button>
          </div>
        </header>

        {/* Main Viewport */}
        <main className="flex-1 px-4 sm:px-6 lg:px-8 py-6 max-w-[1200px] w-full mx-auto">
          {storageError && (
            <div
              role="alert"
              className="mb-5 flex items-center justify-between gap-3 rounded-xl border border-[#FECACA] bg-[#FEF2F2] px-4 py-3 text-xs text-[#B91C1C]"
            >
              <div className="flex items-center gap-2.5">
                <AlertCircle className="h-4 w-4 shrink-0" aria-hidden="true" />
                <span>{storageError}</span>
              </div>
              <button
                type="button"
                onClick={() => setStorageError(null)}
                aria-label="Dismiss error banner"
                className="rounded p-1 hover:bg-[#FEE2E2]"
              >
                <X className="h-3.5 w-3.5" aria-hidden="true" />
              </button>
            </div>
          )}

          {/* Page Title & Contextual Subtitle */}
          <div className="mb-6 flex flex-col sm:flex-row sm:items-end justify-between gap-3">
            <div>
              <h1 className="text-2xl font-bold tracking-tight text-[#181622] text-balance">
                {currentMeta.title}
              </h1>
              <p className="mt-1 text-sm text-[#5B5670]">{currentMeta.subtitle}</p>
            </div>
          </div>

          {activeView === 'dashboard' && (
            <DashboardView
              subjects={subjects}
              tasks={tasks}
              onToggleTaskStatus={handleToggleTaskStatus}
              onNavigate={handleNavigate}
              onOpenNewTask={() => handleOpenNewTask()}
              onOpenNewSubject={handleOpenNewSubject}
              onSelectSubjectTasks={handleSelectSubjectTasks}
            />
          )}

          {activeView === 'tasks' && (
            <TasksView
              tasks={tasks}
              subjects={subjects}
              searchQuery={searchQuery}
              onSearchChange={setSearchQuery}
              statusFilter={statusFilter}
              onStatusFilterChange={setStatusFilter}
              subjectFilter={subjectFilter}
              onSubjectFilterChange={setSubjectFilter}
              priorityFilter={priorityFilter}
              onPriorityFilterChange={setPriorityFilter}
              sortBy={sortBy}
              onSortByChange={setSortBy}
              onToggleStatus={handleToggleTaskStatus}
              onEditTask={handleOpenEditTask}
              onDeleteTask={handleRequestDeleteTask}
              onOpenNewTask={() => handleOpenNewTask()}
            />
          )}

          {activeView === 'subjects' && (
            <SubjectsView
              subjects={subjects}
              tasks={tasks}
              onAddSubject={handleOpenNewSubject}
              onEditSubject={handleOpenEditSubject}
              onDeleteSubject={handleRequestDeleteSubject}
              onViewSubjectTasks={handleSelectSubjectTasks}
              onAddTaskForSubject={(subjectId) => handleOpenNewTask({ subjectId })}
            />
          )}

          {activeView === 'schedule' && (
            <ScheduleView
              tasks={tasks}
              subjects={subjects}
              onToggleStatus={handleToggleTaskStatus}
              onEditTask={handleOpenEditTask}
              onDeleteTask={handleRequestDeleteTask}
              onAddTaskForDate={(date) => handleOpenNewTask({ date })}
            />
          )}
        </main>
      </div>

      {/* Modals */}
      <SubjectModal
        isOpen={subjectModalOpen}
        editingSubject={editingSubject}
        existingSubjects={subjects}
        onClose={() => {
          setSubjectModalOpen(false);
          setEditingSubject(null);
        }}
        onSave={handleSaveSubject}
      />

      <TaskModal
        isOpen={taskModalOpen}
        editingTask={editingTask}
        subjects={subjects}
        defaultDate={taskDefaultDate}
        defaultSubjectId={taskDefaultSubjectId}
        onClose={() => {
          setTaskModalOpen(false);
          setEditingTask(null);
          setTaskDefaultDate(undefined);
          setTaskDefaultSubjectId(undefined);
        }}
        onSave={handleSaveTask}
        onOpenNewSubject={handleOpenNewSubject}
      />

      <ConfirmModal
        isOpen={confirmState !== null}
        title={confirmState?.title || ''}
        description={confirmState?.description || ''}
        confirmLabel={confirmState?.confirmLabel || 'Delete'}
        onConfirm={handleConfirmDelete}
        onCancel={() => setConfirmState(null)}
      />

      <ToastContainer toasts={toasts} onDismiss={dismissToast} />
    </div>
  );
}
