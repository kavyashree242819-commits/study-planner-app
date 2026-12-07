import {
  Check,
  ClipboardList,
  Pencil,
  Plus,
  Search,
  Trash2,
  X,
} from 'lucide-react';
import {
  Priority,
  StudyTask,
  Subject,
  TaskFilterStatus,
  TaskSortBy,
} from '../types/planner';
import {
  formatPriorityLabel,
  getRelativeDateLabel,
  priorityWeight,
} from '../utils/storage';

interface TasksViewProps {
  tasks: StudyTask[];
  subjects: Subject[];
  searchQuery: string;
  onSearchChange: (value: string) => void;
  statusFilter: TaskFilterStatus;
  onStatusFilterChange: (status: TaskFilterStatus) => void;
  subjectFilter: string;
  onSubjectFilterChange: (subjectId: string) => void;
  priorityFilter: Priority | 'all';
  onPriorityFilterChange: (priority: Priority | 'all') => void;
  sortBy: TaskSortBy;
  onSortByChange: (sort: TaskSortBy) => void;
  onToggleStatus: (taskId: string) => void;
  onEditTask: (task: StudyTask) => void;
  onDeleteTask: (task: StudyTask) => void;
  onOpenNewTask: () => void;
}

export function TasksView({
  tasks,
  subjects,
  searchQuery,
  onSearchChange,
  statusFilter,
  onStatusFilterChange,
  subjectFilter,
  onSubjectFilterChange,
  priorityFilter,
  onPriorityFilterChange,
  sortBy,
  onSortByChange,
  onToggleStatus,
  onEditTask,
  onDeleteTask,
  onOpenNewTask,
}: TasksViewProps) {
  const subjectMap = new Map<string, Subject>();
  subjects.forEach((s) => subjectMap.set(s.id, s));

  const normalizedQuery = searchQuery.trim().toLowerCase();

  const filteredTasks = tasks
    .filter((task) => {
      if (statusFilter !== 'all' && task.status !== statusFilter) return false;
      if (subjectFilter !== 'all' && task.subjectId !== subjectFilter) return false;
      if (priorityFilter !== 'all' && task.priority !== priorityFilter) return false;

      if (normalizedQuery) {
        const subject = subjectMap.get(task.subjectId);
        const searchable = [
          task.title,
          task.notes,
          subject?.name || '',
          subject?.code || '',
        ]
          .join(' ')
          .toLowerCase();
        if (!searchable.includes(normalizedQuery)) return false;
      }
      return true;
    })
    .sort((a, b) => {
      if (sortBy === 'date-asc') {
        if (a.date !== b.date) return a.date.localeCompare(b.date);
        return priorityWeight(b.priority) - priorityWeight(a.priority);
      }
      if (sortBy === 'date-desc') {
        if (a.date !== b.date) return b.date.localeCompare(a.date);
        return priorityWeight(b.priority) - priorityWeight(a.priority);
      }
      if (sortBy === 'priority-desc') {
        const diff = priorityWeight(b.priority) - priorityWeight(a.priority);
        return diff !== 0 ? diff : a.date.localeCompare(b.date);
      }
      return b.createdAt.localeCompare(a.createdAt);
    });

  const allCount = tasks.length;
  const pendingCount = tasks.filter((t) => t.status === 'pending').length;
  const completedCount = tasks.filter((t) => t.status === 'completed').length;

  const hasActiveFilters =
    normalizedQuery.length > 0 ||
    statusFilter !== 'all' ||
    subjectFilter !== 'all' ||
    priorityFilter !== 'all';

  const clearFilters = () => {
    onSearchChange('');
    onStatusFilterChange('all');
    onSubjectFilterChange('all');
    onPriorityFilterChange('all');
  };

  return (
    <div className="space-y-5">
      {/* Search and Filter Controls */}
      <div className="rounded-xl border border-[#E6E1F2] bg-white p-4 space-y-3.5">
        <div className="flex flex-col lg:flex-row lg:items-center gap-3">
          {/* Search Input */}
          <div className="relative flex-1">
            <Search
              className="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 h-4 w-4 text-[#857EA0]"
              aria-hidden="true"
            />
            <input
              type="search"
              value={searchQuery}
              onChange={(e) => onSearchChange(e.target.value)}
              placeholder="Search tasks by title, notes, or subject..."
              aria-label="Search study tasks"
              className="w-full rounded-lg border border-[#DFD9EC] bg-[#FAF9FD] pl-10 pr-9 py-2 text-sm text-[#181622] placeholder:text-[#8E87A8] focus:bg-white focus:border-[#6D4AFF] focus:outline-none"
            />
            {searchQuery && (
              <button
                type="button"
                onClick={() => onSearchChange('')}
                aria-label="Clear search"
                className="absolute right-2.5 top-1/2 -translate-y-1/2 rounded p-1 text-[#6E6885] hover:bg-[#EFEBF7] hover:text-[#181622]"
              >
                <X className="h-3.5 w-3.5" aria-hidden="true" />
              </button>
            )}
          </div>

          {/* Segmented Status Filter */}
          <div
            className="inline-flex items-center gap-1 rounded-lg bg-[#F4F1FA] p-1 shrink-0"
            role="group"
            aria-label="Filter by task status"
          >
            {(
              [
                { id: 'all', label: 'All', count: allCount },
                { id: 'pending', label: 'Pending', count: pendingCount },
                { id: 'completed', label: 'Completed', count: completedCount },
              ] as const
            ).map((tab) => {
              const active = statusFilter === tab.id;
              return (
                <button
                  key={tab.id}
                  type="button"
                  onClick={() => onStatusFilterChange(tab.id)}
                  className={`px-3 py-1.5 text-xs font-medium rounded-md transition-colors whitespace-nowrap shrink-0 tabular-nums ${
                    active
                      ? 'bg-white text-[#181622] shadow-xs'
                      : 'text-[#5B5670] hover:text-[#181622]'
                  }`}
                >
                  {tab.label} ({tab.count})
                </button>
              );
            })}
          </div>
        </div>

        {/* Secondary Filters Row */}
        <div className="flex flex-wrap items-center justify-between gap-3 pt-1 border-t border-[#F3EFFA]">
          <div className="flex flex-wrap items-center gap-2.5">
            <select
              value={subjectFilter}
              onChange={(e) => onSubjectFilterChange(e.target.value)}
              aria-label="Filter by subject"
              className="rounded-lg border border-[#DFD9EC] bg-white px-3 py-1.5 text-xs font-medium text-[#2E2A3F] focus:border-[#6D4AFF] focus:outline-none"
            >
              <option value="all">All Subjects</option>
              {subjects.map((subj) => (
                <option key={subj.id} value={subj.id}>
                  {subj.code} — {subj.name}
                </option>
              ))}
            </select>

            <select
              value={priorityFilter}
              onChange={(e) => onPriorityFilterChange(e.target.value as Priority | 'all')}
              aria-label="Filter by priority"
              className="rounded-lg border border-[#DFD9EC] bg-white px-3 py-1.5 text-xs font-medium text-[#2E2A3F] focus:border-[#6D4AFF] focus:outline-none"
            >
              <option value="all">All Priorities</option>
              <option value="high">High Priority</option>
              <option value="medium">Medium Priority</option>
              <option value="low">Low Priority</option>
            </select>

            <select
              value={sortBy}
              onChange={(e) => onSortByChange(e.target.value as TaskSortBy)}
              aria-label="Sort tasks"
              className="rounded-lg border border-[#DFD9EC] bg-white px-3 py-1.5 text-xs font-medium text-[#2E2A3F] focus:border-[#6D4AFF] focus:outline-none"
            >
              <option value="date-asc">Due Date (Earliest)</option>
              <option value="date-desc">Due Date (Latest)</option>
              <option value="priority-desc">Priority (High to Low)</option>
              <option value="newest">Recently Added</option>
            </select>
          </div>

          {hasActiveFilters && (
            <button
              type="button"
              onClick={clearFilters}
              className="text-xs font-medium text-[#6D4AFF] hover:text-[#5B38E8] transition-colors whitespace-nowrap"
            >
              Reset filters
            </button>
          )}
        </div>
      </div>

      {/* Task List */}
      <div className="rounded-xl border border-[#E6E1F2] bg-white overflow-hidden">
        {filteredTasks.length === 0 ? (
          <div className="px-6 py-14 text-center">
            <ClipboardList className="mx-auto h-9 w-9 text-[#9E94BD]" aria-hidden="true" />
            <h3 className="mt-3 text-base font-semibold text-[#181622]">
              {tasks.length === 0 ? 'No study tasks yet' : 'No matching tasks found'}
            </h3>
            <p className="mt-1 text-xs text-[#6E6885] max-w-sm mx-auto">
              {tasks.length === 0
                ? 'Start organizing your coursework by adding your first study task with a subject, date, and priority.'
                : 'Try adjusting your search query or clearing your active status and subject filters.'}
            </p>
            {tasks.length === 0 ? (
              <button
                type="button"
                onClick={onOpenNewTask}
                className="mt-4 inline-flex items-center gap-1.5 rounded-lg bg-[#6D4AFF] px-4 py-2 text-xs font-medium text-white hover:bg-[#5B38E8] transition-colors whitespace-nowrap"
              >
                <Plus className="h-3.5 w-3.5" aria-hidden="true" />
                <span>Add First Task</span>
              </button>
            ) : (
              <button
                type="button"
                onClick={clearFilters}
                className="mt-4 inline-flex items-center gap-1.5 rounded-lg border border-[#DFD9EC] bg-white px-4 py-2 text-xs font-medium text-[#2E2A3F] hover:bg-[#F8F6FC] transition-colors whitespace-nowrap"
              >
                <span>Clear Filters</span>
              </button>
            )}
          </div>
        ) : (
          <ul className="divide-y divide-[#EFEBF7]">
            {filteredTasks.map((task) => {
              const subject = subjectMap.get(task.subjectId);
              const dateInfo = getRelativeDateLabel(task.date);
              const isCompleted = task.status === 'completed';

              return (
                <li
                  key={task.id}
                  className={`flex flex-col sm:flex-row sm:items-center justify-between gap-3 px-5 py-4 transition-colors ${
                    isCompleted ? 'bg-[#FCFBFE]' : 'bg-white hover:bg-[#FAF8FE]'
                  }`}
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

                      {task.notes && (
                        <p className="mt-1 text-xs text-[#6E6885] line-clamp-2">{task.notes}</p>
                      )}

                      <div className="mt-1.5 flex flex-wrap items-center gap-x-2 gap-y-1 text-xs text-[#6E6885]">
                        <span className="inline-flex items-center gap-1.5 font-medium text-[#433D59]">
                          <span
                            className="inline-block h-2 w-2 rounded-xs shrink-0"
                            style={{ backgroundColor: subject?.color || '#6D4AFF' }}
                            aria-hidden="true"
                          />
                          <span>
                            {subject ? `${subject.code} · ${subject.name}` : 'Unassigned Subject'}
                          </span>
                        </span>
                        <span aria-hidden="true">·</span>
                        <span
                          className={`tabular-nums ${
                            !isCompleted && dateInfo.isOverdue
                              ? 'font-medium text-[#DC2626]'
                              : !isCompleted && dateInfo.isToday
                              ? 'font-medium text-[#6D4AFF]'
                              : ''
                          }`}
                        >
                          {!isCompleted && dateInfo.isOverdue
                            ? `Overdue (${dateInfo.label})`
                            : dateInfo.label}
                        </span>
                        <span aria-hidden="true">·</span>
                        <span
                          className={
                            !isCompleted && task.priority === 'high'
                              ? 'font-medium text-[#B45309]'
                              : ''
                          }
                        >
                          {formatPriorityLabel(task.priority)}
                        </span>
                        <span aria-hidden="true">·</span>
                        <span className={isCompleted ? 'text-[#16A34A] font-medium' : ''}>
                          {isCompleted ? 'Completed' : 'Pending'}
                        </span>
                      </div>
                    </div>
                  </div>

                  <div className="flex items-center gap-1.5 self-end sm:self-center shrink-0">
                    <button
                      type="button"
                      onClick={() => onEditTask(task)}
                      aria-label={`Edit task "${task.title}"`}
                      className="inline-flex items-center gap-1.5 rounded-lg px-2.5 py-1.5 text-xs font-medium text-[#4A455E] hover:bg-[#F2EFFA] hover:text-[#181622] transition-colors whitespace-nowrap"
                    >
                      <Pencil className="h-3.5 w-3.5" aria-hidden="true" />
                      <span>Edit</span>
                    </button>
                    <button
                      type="button"
                      onClick={() => onDeleteTask(task)}
                      aria-label={`Delete task "${task.title}"`}
                      className="inline-flex items-center gap-1.5 rounded-lg px-2.5 py-1.5 text-xs font-medium text-[#B91C1C] hover:bg-[#FEF2F2] transition-colors whitespace-nowrap"
                    >
                      <Trash2 className="h-3.5 w-3.5" aria-hidden="true" />
                      <span>Delete</span>
                    </button>
                  </div>
                </li>
              );
            })}
          </ul>
        )}
      </div>
    </div>
  );
}
