import { Calendar, Check, Pencil, Plus, Trash2 } from 'lucide-react';
import { useState } from 'react';
import { StudyTask, Subject } from '../types/planner';
import {
  addDaysToToday,
  formatPriorityLabel,
  getScheduleGroupHeading,
  priorityWeight,
} from '../utils/storage';

interface ScheduleViewProps {
  tasks: StudyTask[];
  subjects: Subject[];
  onToggleStatus: (taskId: string) => void;
  onEditTask: (task: StudyTask) => void;
  onDeleteTask: (task: StudyTask) => void;
  onAddTaskForDate: (date: string) => void;
}

export function ScheduleView({
  tasks,
  subjects,
  onToggleStatus,
  onEditTask,
  onDeleteTask,
  onAddTaskForDate,
}: ScheduleViewProps) {
  const [scope, setScope] = useState<'upcoming' | 'all'>('upcoming');
  const [showCompleted, setShowCompleted] = useState<boolean>(true);

  const todayStr = addDaysToToday(0);
  const subjectMap = new Map<string, Subject>();
  subjects.forEach((s) => subjectMap.set(s.id, s));

  const visibleTasks = tasks.filter((task) => {
    if (!showCompleted && task.status === 'completed') return false;
    if (scope === 'upcoming') {
      // Show today & future, plus overdue pending tasks so nothing important is hidden
      const isOverduePending = task.date < todayStr && task.status === 'pending';
      return task.date >= todayStr || isOverduePending;
    }
    return true;
  });

  // Group tasks chronologically by YYYY-MM-DD
  const groupedMap = new Map<string, StudyTask[]>();
  visibleTasks.forEach((task) => {
    const existing = groupedMap.get(task.date) || [];
    existing.push(task);
    groupedMap.set(task.date, existing);
  });

  const sortedDates = Array.from(groupedMap.keys()).sort((a, b) => a.localeCompare(b));

  return (
    <div className="space-y-5">
      {/* Schedule Controls */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 rounded-xl border border-[#E6E1F2] bg-white px-5 py-4">
        <div className="flex flex-wrap items-center gap-3">
          <div
            className="inline-flex items-center gap-1 rounded-lg bg-[#F4F1FA] p-1"
            role="group"
            aria-label="Schedule time scope"
          >
            <button
              type="button"
              onClick={() => setScope('upcoming')}
              className={`px-3 py-1.5 text-xs font-medium rounded-md transition-colors whitespace-nowrap shrink-0 ${
                scope === 'upcoming'
                  ? 'bg-white text-[#181622] shadow-xs'
                  : 'text-[#5B5670] hover:text-[#181622]'
              }`}
            >
              Upcoming & Today
            </button>
            <button
              type="button"
              onClick={() => setScope('all')}
              className={`px-3 py-1.5 text-xs font-medium rounded-md transition-colors whitespace-nowrap shrink-0 ${
                scope === 'all'
                  ? 'bg-white text-[#181622] shadow-xs'
                  : 'text-[#5B5670] hover:text-[#181622]'
              }`}
            >
              All Dates
            </button>
          </div>

          <label className="inline-flex items-center gap-2 text-xs font-medium text-[#4A455E] cursor-pointer select-none">
            <input
              type="checkbox"
              checked={showCompleted}
              onChange={(e) => setShowCompleted(e.target.checked)}
              className="h-4 w-4 rounded border-[#C9C0E0] text-[#6D4AFF] focus:ring-[#6D4AFF]"
            />
            <span>Show completed</span>
          </label>
        </div>

        <button
          type="button"
          onClick={() => onAddTaskForDate(todayStr)}
          className="inline-flex items-center justify-center gap-1.5 rounded-lg bg-[#6D4AFF] px-4 py-2 text-xs font-medium text-white hover:bg-[#5B38E8] transition-colors whitespace-nowrap shrink-0"
        >
          <Plus className="h-3.5 w-3.5" aria-hidden="true" />
          <span>Schedule Task</span>
        </button>
      </div>

      {/* Date Groups */}
      {sortedDates.length === 0 ? (
        <div className="rounded-xl border border-[#E6E1F2] bg-white px-6 py-14 text-center">
          <Calendar className="mx-auto h-9 w-9 text-[#9E94BD]" aria-hidden="true" />
          <h3 className="mt-3 text-base font-semibold text-[#181622]">
            No study activities scheduled
          </h3>
          <p className="mt-1 text-xs text-[#6E6885] max-w-sm mx-auto">
            Your calendar is clear for this view. Add a study session or switch to All Dates to
            review earlier completed work.
          </p>
          <button
            type="button"
            onClick={() => onAddTaskForDate(todayStr)}
            className="mt-4 inline-flex items-center gap-1.5 rounded-lg bg-[#6D4AFF] px-4 py-2 text-xs font-medium text-white hover:bg-[#5B38E8] transition-colors whitespace-nowrap"
          >
            <Plus className="h-3.5 w-3.5" aria-hidden="true" />
            <span>Schedule Today</span>
          </button>
        </div>
      ) : (
        <div className="space-y-4">
          {sortedDates.map((dateStr) => {
            const dayTasks = [...(groupedMap.get(dateStr) || [])].sort((a, b) => {
              if (a.status !== b.status) return a.status === 'pending' ? -1 : 1;
              return priorityWeight(b.priority) - priorityWeight(a.priority);
            });
            const groupMeta = getScheduleGroupHeading(dateStr);

            return (
              <section
                key={dateStr}
                className="rounded-xl border border-[#E6E1F2] bg-white overflow-hidden"
              >
                <div className="flex items-center justify-between gap-4 px-5 py-3.5 border-b border-[#EFEBF7] bg-[#FCFBFE]">
                  <div className="flex flex-wrap items-baseline gap-x-2.5 gap-y-0.5">
                    <h3
                      className={`text-sm font-semibold ${
                        groupMeta.isOverdue ? 'text-[#DC2626]' : 'text-[#181622]'
                      }`}
                    >
                      {groupMeta.heading}
                    </h3>
                    <span className="text-xs text-[#6E6885]">{groupMeta.sublabel}</span>
                    <span className="text-xs text-[#857EA0] tabular-nums">
                      · {dayTasks.length} {dayTasks.length === 1 ? 'activity' : 'activities'}
                    </span>
                  </div>

                  <button
                    type="button"
                    onClick={() => onAddTaskForDate(dateStr)}
                    className="inline-flex items-center gap-1 text-xs font-medium text-[#6D4AFF] hover:text-[#5B38E8] transition-colors whitespace-nowrap shrink-0"
                  >
                    <Plus className="h-3.5 w-3.5" aria-hidden="true" />
                    <span>Add</span>
                  </button>
                </div>

                <ul className="divide-y divide-[#EFEBF7]">
                  {dayTasks.map((task) => {
                    const subject = subjectMap.get(task.subjectId);
                    const isCompleted = task.status === 'completed';

                    return (
                      <li
                        key={task.id}
                        className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 px-5 py-3.5 hover:bg-[#FAF8FE] transition-colors"
                      >
                        <div className="flex items-start gap-3.5 min-w-0 flex-1">
                          <button
                            type="button"
                            onClick={() => onToggleStatus(task.id)}
                            aria-label={
                              isCompleted
                                ? `Mark "${task.title}" as pending`
                                : `Mark "${task.title}" as completed`
                            }
                            aria-pressed={isCompleted}
                            className={`mt-0.5 flex h-5 w-5 shrink-0 items-center justify-center rounded-md border transition-colors ${
                              isCompleted
                                ? 'border-[#6D4AFF] bg-[#6D4AFF] text-white'
                                : 'border-[#C9C0E0] bg-white hover:border-[#6D4AFF]'
                            }`}
                          >
                            {isCompleted && <Check className="h-3.5 w-3.5" aria-hidden="true" />}
                          </button>

                          <div className="min-w-0 flex-1">
                            <p
                              className={`text-sm font-medium leading-snug ${
                                isCompleted ? 'line-through text-[#857EA0]' : 'text-[#181622]'
                              }`}
                            >
                              {task.title}
                            </p>
                            <div className="mt-1 flex flex-wrap items-center gap-x-2 gap-y-0.5 text-xs text-[#6E6885]">
                              <span className="inline-flex items-center gap-1.5 font-medium text-[#433D59]">
                                <span
                                  className="inline-block h-2 w-2 rounded-xs shrink-0"
                                  style={{ backgroundColor: subject?.color || '#6D4AFF' }}
                                  aria-hidden="true"
                                />
                                <span>
                                  {subject ? `${subject.code} · ${subject.name}` : 'Unassigned'}
                                </span>
                              </span>
                              <span aria-hidden="true">·</span>
                              <span>{formatPriorityLabel(task.priority)}</span>
                              <span aria-hidden="true">·</span>
                              <span className={isCompleted ? 'text-[#16A34A] font-medium' : ''}>
                                {isCompleted ? 'Completed' : 'Pending'}
                              </span>
                            </div>
                          </div>
                        </div>

                        <div className="flex items-center gap-1 self-end sm:self-center shrink-0">
                          <button
                            type="button"
                            onClick={() => onEditTask(task)}
                            aria-label={`Edit task "${task.title}"`}
                            className="rounded-lg p-1.5 text-[#5B5670] hover:bg-[#F2EFFA] hover:text-[#181622] transition-colors"
                          >
                            <Pencil className="h-3.5 w-3.5" aria-hidden="true" />
                          </button>
                          <button
                            type="button"
                            onClick={() => onDeleteTask(task)}
                            aria-label={`Delete task "${task.title}"`}
                            className="rounded-lg p-1.5 text-[#B91C1C] hover:bg-[#FEF2F2] transition-colors"
                          >
                            <Trash2 className="h-3.5 w-3.5" aria-hidden="true" />
                          </button>
                        </div>
                      </li>
                    );
                  })}
                </ul>
              </section>
            );
          })}
        </div>
      )}
    </div>
  );
}
