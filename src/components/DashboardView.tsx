import {
  ArrowRight,
  BookOpen,
  Calendar,
  Check,
  CheckCircle2,
  Clock,
  Plus,
} from 'lucide-react';
import { ActiveView, StudyTask, Subject } from '../types/planner';
import {
  formatPriorityLabel,
  getRelativeDateLabel,
  priorityWeight,
} from '../utils/storage';

interface DashboardViewProps {
  subjects: Subject[];
  tasks: StudyTask[];
  onToggleTaskStatus: (taskId: string) => void;
  onNavigate: (view: ActiveView) => void;
  onOpenNewTask: () => void;
  onOpenNewSubject: () => void;
  onSelectSubjectTasks: (subjectId: string) => void;
}

export function DashboardView({
  subjects,
  tasks,
  onToggleTaskStatus,
  onNavigate,
  onOpenNewTask,
  onOpenNewSubject,
  onSelectSubjectTasks,
}: DashboardViewProps) {
  const totalSubjects = subjects.length;
  const totalTasks = tasks.length;
  const completedTasks = tasks.filter((t) => t.status === 'completed').length;
  const pendingTasks = totalTasks - completedTasks;
  const progressPercent = totalTasks > 0 ? Math.round((completedTasks / totalTasks) * 100) : 0;

  const subjectMap = new Map<string, Subject>();
  subjects.forEach((s) => subjectMap.set(s.id, s));

  const upcomingPendingTasks = [...tasks]
    .filter((t) => t.status === 'pending')
    .sort((a, b) => {
      if (a.date !== b.date) return a.date.localeCompare(b.date);
      return priorityWeight(b.priority) - priorityWeight(a.priority);
    })
    .slice(0, 5);

  const overdueCount = tasks.filter(
    (t) => t.status === 'pending' && getRelativeDateLabel(t.date).isOverdue
  ).length;

  return (
    <div className="space-y-6">
      {/* 4-Column KPI Strip */}
      <section aria-label="Study overview metrics" className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-4">
        <div className="rounded-xl border border-[#E6E1F2] bg-white p-5">
          <div className="flex items-center justify-between">
            <span className="text-xs font-medium text-[#6E6885]">Total Subjects</span>
            <BookOpen className="h-4 w-4 text-[#6D4AFF]" aria-hidden="true" />
          </div>
          <p className="mt-3 text-3xl font-semibold tracking-tight text-[#181622] tabular-nums">
            {totalSubjects}
          </p>
          <p className="mt-1 text-xs text-[#6E6885]">
            {totalSubjects === 1 ? 'Active course enrolled' : 'Active courses enrolled'}
          </p>
        </div>

        <div className="rounded-xl border border-[#E6E1F2] bg-white p-5">
          <div className="flex items-center justify-between">
            <span className="text-xs font-medium text-[#6E6885]">Pending Tasks</span>
            <Clock className="h-4 w-4 text-[#D97706]" aria-hidden="true" />
          </div>
          <p className="mt-3 text-3xl font-semibold tracking-tight text-[#181622] tabular-nums">
            {pendingTasks}
          </p>
          <p className="mt-1 text-xs text-[#6E6885] tabular-nums">
            {overdueCount > 0 ? `${overdueCount} past due date` : 'All upcoming on track'}
          </p>
        </div>

        <div className="rounded-xl border border-[#E6E1F2] bg-white p-5">
          <div className="flex items-center justify-between">
            <span className="text-xs font-medium text-[#6E6885]">Completed Tasks</span>
            <CheckCircle2 className="h-4 w-4 text-[#16A34A]" aria-hidden="true" />
          </div>
          <p className="mt-3 text-3xl font-semibold tracking-tight text-[#181622] tabular-nums">
            {completedTasks}
          </p>
          <p className="mt-1 text-xs text-[#6E6885] tabular-nums">
            Out of {totalTasks} scheduled tasks
          </p>
        </div>

        <div className="rounded-xl border border-[#E6E1F2] bg-white p-5">
          <div className="flex items-center justify-between">
            <span className="text-xs font-medium text-[#6E6885]">Study Progress</span>
            <span className="text-xs font-mono font-semibold text-[#6D4AFF] tabular-nums">
              {progressPercent}%
            </span>
          </div>
          <p className="mt-3 text-3xl font-semibold tracking-tight text-[#181622] tabular-nums">
            {progressPercent}%
          </p>
          <div
            className="mt-2.5 h-2 w-full overflow-hidden rounded-full bg-[#EFEBF9]"
            role="progressbar"
            aria-valuenow={progressPercent}
            aria-valuemin={0}
            aria-valuemax={100}
            aria-label="Overall study completion progress"
          >
            <div
              className="h-full rounded-full bg-[#6D4AFF] transition-all duration-300"
              style={{ width: `${progressPercent}%` }}
            />
          </div>
        </div>
      </section>

      {/* Main Two-Column Content */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        {/* Upcoming Tasks Panel */}
        <section className="lg:col-span-7 rounded-xl border border-[#E6E1F2] bg-white">
          <div className="flex items-center justify-between gap-4 px-5 py-4 border-b border-[#EFEBF7]">
            <div>
              <h2 className="text-base font-semibold text-[#181622]">Upcoming Study Tasks</h2>
              <p className="mt-0.5 text-xs text-[#6E6885]">
                Next pending sessions ordered by due date
              </p>
            </div>
            <div className="flex items-center gap-3 shrink-0">
              <button
                type="button"
                onClick={() => onNavigate('schedule')}
                className="inline-flex items-center gap-1 text-xs font-medium text-[#6D4AFF] hover:text-[#5B38E8] transition-colors whitespace-nowrap"
              >
                <span>Schedule</span>
                <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
              </button>
            </div>
          </div>

          {upcomingPendingTasks.length === 0 ? (
            <div className="px-6 py-12 text-center">
              <Calendar className="mx-auto h-8 w-8 text-[#9E94BD]" aria-hidden="true" />
              <h3 className="mt-3 text-sm font-semibold text-[#181622]">
                {totalTasks === 0 ? 'No study tasks yet' : 'All tasks completed'}
              </h3>
              <p className="mt-1 text-xs text-[#6E6885] max-w-xs mx-auto">
                {totalTasks === 0
                  ? 'Create your first study task to start tracking assignments and deadlines.'
                  : 'You have completed every scheduled task. Add a new study session when ready.'}
              </p>
              <button
                type="button"
                onClick={onOpenNewTask}
                className="mt-4 inline-flex items-center gap-1.5 rounded-lg bg-[#6D4AFF] px-4 py-2 text-xs font-medium text-white hover:bg-[#5B38E8] transition-colors whitespace-nowrap"
              >
                <Plus className="h-3.5 w-3.5" aria-hidden="true" />
                <span>Add Task</span>
              </button>
            </div>
          ) : (
            <ul className="divide-y divide-[#EFEBF7]">
              {upcomingPendingTasks.map((task) => {
                const subject = subjectMap.get(task.subjectId);
                const dateInfo = getRelativeDateLabel(task.date);
                return (
                  <li
                    key={task.id}
                    className="flex items-start gap-3.5 px-5 py-3.5 hover:bg-[#FAF8FE] transition-colors"
                  >
                    <button
                      type="button"
                      onClick={() => onToggleTaskStatus(task.id)}
                      aria-label={`Mark "${task.title}" as completed`}
                      className="mt-0.5 flex h-5 w-5 shrink-0 items-center justify-center rounded-md border border-[#C9C0E0] bg-white hover:border-[#6D4AFF] transition-colors"
                    >
                      <span className="sr-only">Complete task</span>
                    </button>

                    <div className="min-w-0 flex-1">
                      <p className="text-sm font-medium text-[#181622] leading-snug">
                        {task.title}
                      </p>
                      <div className="mt-1 flex flex-wrap items-center gap-x-2 gap-y-0.5 text-xs text-[#6E6885]">
                        <span className="inline-flex items-center gap-1.5 font-medium text-[#433D59]">
                          <span
                            className="inline-block h-2 w-2 rounded-xs shrink-0"
                            style={{ backgroundColor: subject?.color || '#6D4AFF' }}
                            aria-hidden="true"
                          />
                          <span>{subject ? `${subject.code} · ${subject.name}` : 'Unassigned'}</span>
                        </span>
                        <span aria-hidden="true">·</span>
                        <span
                          className={`tabular-nums ${
                            dateInfo.isOverdue
                              ? 'font-medium text-[#DC2626]'
                              : dateInfo.isToday
                              ? 'font-medium text-[#6D4AFF]'
                              : ''
                          }`}
                        >
                          {dateInfo.isOverdue ? `Overdue (${dateInfo.label})` : dateInfo.label}
                        </span>
                        <span aria-hidden="true">·</span>
                        <span
                          className={
                            task.priority === 'high'
                              ? 'font-medium text-[#B45309]'
                              : 'text-[#6E6885]'
                          }
                        >
                          {formatPriorityLabel(task.priority)}
                        </span>
                      </div>
                    </div>
                  </li>
                );
              })}
            </ul>
          )}

          {tasks.length > 0 && (
            <div className="flex items-center justify-between px-5 py-3 border-t border-[#EFEBF7] bg-[#FCFBFE] rounded-b-xl">
              <span className="text-xs text-[#6E6885] tabular-nums">
                Showing {upcomingPendingTasks.length} of {pendingTasks} pending
              </span>
              <button
                type="button"
                onClick={() => onNavigate('tasks')}
                className="text-xs font-medium text-[#6D4AFF] hover:text-[#5B38E8] transition-colors whitespace-nowrap"
              >
                Manage all tasks
              </button>
            </div>
          )}
        </section>

        {/* Subject Progress Breakdown */}
        <section className="lg:col-span-5 rounded-xl border border-[#E6E1F2] bg-white">
          <div className="flex items-center justify-between gap-4 px-5 py-4 border-b border-[#EFEBF7]">
            <div>
              <h2 className="text-base font-semibold text-[#181622]">Progress by Subject</h2>
              <p className="mt-0.5 text-xs text-[#6E6885]">Completion across enrolled courses</p>
            </div>
            <button
              type="button"
              onClick={onOpenNewSubject}
              className="inline-flex items-center gap-1 text-xs font-medium text-[#6D4AFF] hover:text-[#5B38E8] transition-colors whitespace-nowrap shrink-0"
            >
              <Plus className="h-3.5 w-3.5" aria-hidden="true" />
              <span>Add Subject</span>
            </button>
          </div>

          {subjects.length === 0 ? (
            <div className="px-6 py-12 text-center">
              <BookOpen className="mx-auto h-8 w-8 text-[#9E94BD]" aria-hidden="true" />
              <h3 className="mt-3 text-sm font-semibold text-[#181622]">No subjects added</h3>
              <p className="mt-1 text-xs text-[#6E6885] max-w-xs mx-auto">
                Add your college courses to organize study tasks and measure subject progress.
              </p>
              <button
                type="button"
                onClick={onOpenNewSubject}
                className="mt-4 inline-flex items-center gap-1.5 rounded-lg bg-[#6D4AFF] px-4 py-2 text-xs font-medium text-white hover:bg-[#5B38E8] transition-colors whitespace-nowrap"
              >
                <Plus className="h-3.5 w-3.5" aria-hidden="true" />
                <span>Add First Subject</span>
              </button>
            </div>
          ) : (
            <ul className="divide-y divide-[#EFEBF7]">
              {subjects.map((subject) => {
                const subjTasks = tasks.filter((t) => t.subjectId === subject.id);
                const subjDone = subjTasks.filter((t) => t.status === 'completed').length;
                const subjTotal = subjTasks.length;
                const subjPercent = subjTotal > 0 ? Math.round((subjDone / subjTotal) * 100) : 0;

                return (
                  <li key={subject.id} className="px-5 py-4">
                    <button
                      type="button"
                      onClick={() => onSelectSubjectTasks(subject.id)}
                      className="w-full text-left group"
                    >
                      <div className="flex items-center justify-between gap-3">
                        <div className="min-w-0">
                          <div className="flex items-center gap-2">
                            <span
                              className="inline-block h-2.5 w-2.5 rounded-xs shrink-0"
                              style={{ backgroundColor: subject.color }}
                              aria-hidden="true"
                            />
                            <span className="text-xs font-mono font-medium text-[#6E6885]">
                              {subject.code}
                            </span>
                          </div>
                          <p className="mt-0.5 text-sm font-medium text-[#181622] group-hover:text-[#6D4AFF] transition-colors truncate">
                            {subject.name}
                          </p>
                        </div>
                        <div className="text-right shrink-0">
                          <span className="text-sm font-semibold text-[#181622] tabular-nums">
                            {subjPercent}%
                          </span>
                          <p className="text-[11px] text-[#6E6885] tabular-nums">
                            {subjDone}/{subjTotal} tasks
                          </p>
                        </div>
                      </div>

                      <div className="mt-2.5 h-1.5 w-full overflow-hidden rounded-full bg-[#EFEBF9]">
                        <div
                          className="h-full rounded-full transition-all duration-300"
                          style={{
                            width: `${subjPercent}%`,
                            backgroundColor: subject.color,
                          }}
                        />
                      </div>
                    </button>
                  </li>
                );
              })}
            </ul>
          )}

          {subjects.length > 0 && (
            <div className="flex items-center justify-between px-5 py-3 border-t border-[#EFEBF7] bg-[#FCFBFE] rounded-b-xl">
              <span className="text-xs text-[#6E6885] tabular-nums">
                {subjects.reduce((acc, s) => acc + s.credits, 0)} total credits
              </span>
              <button
                type="button"
                onClick={() => onNavigate('subjects')}
                className="inline-flex items-center gap-1 text-xs font-medium text-[#6D4AFF] hover:text-[#5B38E8] transition-colors whitespace-nowrap"
              >
                <span>All subjects</span>
                <Check className="h-3.5 w-3.5 hidden" aria-hidden="true" />
                <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
              </button>
            </div>
          )}
        </section>
      </div>
    </div>
  );
}
