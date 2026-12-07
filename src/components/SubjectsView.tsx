import { BookOpen, Pencil, Plus, Trash2 } from 'lucide-react';
import { StudyTask, Subject } from '../types/planner';

interface SubjectsViewProps {
  subjects: Subject[];
  tasks: StudyTask[];
  onAddSubject: () => void;
  onEditSubject: (subject: Subject) => void;
  onDeleteSubject: (subject: Subject) => void;
  onViewSubjectTasks: (subjectId: string) => void;
  onAddTaskForSubject: (subjectId: string) => void;
}

export function SubjectsView({
  subjects,
  tasks,
  onAddSubject,
  onEditSubject,
  onDeleteSubject,
  onViewSubjectTasks,
  onAddTaskForSubject,
}: SubjectsViewProps) {
  const totalCredits = subjects.reduce((acc, s) => acc + s.credits, 0);

  return (
    <div className="space-y-5">
      {/* Header Bar */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 rounded-xl border border-[#E6E1F2] bg-white px-5 py-4">
        <div>
          <h2 className="text-base font-semibold text-[#181622]">Enrolled Subjects</h2>
          <p className="mt-0.5 text-xs text-[#6E6885] tabular-nums">
            {subjects.length} {subjects.length === 1 ? 'subject' : 'subjects'} · {totalCredits} credit{' '}
            {totalCredits === 1 ? 'hour' : 'hours'}
          </p>
        </div>

        <button
          type="button"
          onClick={onAddSubject}
          className="inline-flex items-center justify-center gap-1.5 rounded-lg bg-[#6D4AFF] px-4 py-2 text-xs font-medium text-white hover:bg-[#5B38E8] transition-colors whitespace-nowrap shrink-0"
        >
          <Plus className="h-3.5 w-3.5" aria-hidden="true" />
          <span>Add Subject</span>
        </button>
      </div>

      {/* Subjects Grid */}
      {subjects.length === 0 ? (
        <div className="rounded-xl border border-[#E6E1F2] bg-white px-6 py-14 text-center">
          <BookOpen className="mx-auto h-9 w-9 text-[#9E94BD]" aria-hidden="true" />
          <h3 className="mt-3 text-base font-semibold text-[#181622]">No subjects added yet</h3>
          <p className="mt-1 text-xs text-[#6E6885] max-w-sm mx-auto">
            Create your college courses first so you can assign study tasks, track progress per
            subject, and plan your weekly schedule.
          </p>
          <button
            type="button"
            onClick={onAddSubject}
            className="mt-4 inline-flex items-center gap-1.5 rounded-lg bg-[#6D4AFF] px-4 py-2 text-xs font-medium text-white hover:bg-[#5B38E8] transition-colors whitespace-nowrap"
          >
            <Plus className="h-3.5 w-3.5" aria-hidden="true" />
            <span>Add First Subject</span>
          </button>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-4">
          {subjects.map((subject) => {
            const subjTasks = tasks.filter((t) => t.subjectId === subject.id);
            const completedCount = subjTasks.filter((t) => t.status === 'completed').length;
            const pendingCount = subjTasks.length - completedCount;
            const percent =
              subjTasks.length > 0 ? Math.round((completedCount / subjTasks.length) * 100) : 0;

            return (
              <article
                key={subject.id}
                className="flex flex-col justify-between rounded-xl border border-[#E6E1F2] bg-white p-5"
              >
                <div>
                  <div className="flex items-start justify-between gap-3">
                    <div className="flex items-center gap-2 text-xs text-[#6E6885]">
                      <span
                        className="inline-block h-2.5 w-2.5 rounded-xs shrink-0"
                        style={{ backgroundColor: subject.color }}
                        aria-hidden="true"
                      />
                      <span className="font-mono font-medium text-[#433D59]">{subject.code}</span>
                      <span aria-hidden="true">·</span>
                      <span className="tabular-nums">{subject.credits} cr</span>
                    </div>

                    <div className="flex items-center gap-1 shrink-0">
                      <button
                        type="button"
                        onClick={() => onEditSubject(subject)}
                        aria-label={`Edit ${subject.name}`}
                        className="rounded-lg p-1.5 text-[#5B5670] hover:bg-[#F4F1FA] hover:text-[#181622] transition-colors"
                      >
                        <Pencil className="h-3.5 w-3.5" aria-hidden="true" />
                      </button>
                      <button
                        type="button"
                        onClick={() => onDeleteSubject(subject)}
                        aria-label={`Delete ${subject.name}`}
                        className="rounded-lg p-1.5 text-[#B91C1C] hover:bg-[#FEF2F2] transition-colors"
                      >
                        <Trash2 className="h-3.5 w-3.5" aria-hidden="true" />
                      </button>
                    </div>
                  </div>

                  <h3 className="mt-2.5 text-base font-semibold text-[#181622] leading-snug">
                    {subject.name}
                  </h3>
                  <p className="mt-1 text-xs text-[#6E6885]">{subject.instructor}</p>

                  <div className="mt-4 pt-4 border-t border-[#F0ECF8]">
                    <div className="flex items-center justify-between text-xs">
                      <span className="text-[#5B5670] tabular-nums">
                        {completedCount} completed · {pendingCount} pending
                      </span>
                      <span className="font-semibold text-[#181622] tabular-nums">{percent}%</span>
                    </div>
                    <div className="mt-2 h-1.5 w-full overflow-hidden rounded-full bg-[#EFEBF9]">
                      <div
                        className="h-full rounded-full transition-all duration-300"
                        style={{
                          width: `${percent}%`,
                          backgroundColor: subject.color,
                        }}
                      />
                    </div>
                  </div>
                </div>

                <div className="mt-4 pt-3.5 border-t border-[#F0ECF8] flex items-center justify-between gap-2">
                  <button
                    type="button"
                    onClick={() => onViewSubjectTasks(subject.id)}
                    className="text-xs font-medium text-[#4A455E] hover:text-[#6D4AFF] transition-colors whitespace-nowrap"
                  >
                    View tasks ({subjTasks.length})
                  </button>
                  <button
                    type="button"
                    onClick={() => onAddTaskForSubject(subject.id)}
                    className="inline-flex items-center gap-1 rounded-lg bg-[#F5F2FC] px-3 py-1.5 text-xs font-medium text-[#5B38E8] hover:bg-[#EAE3FA] transition-colors whitespace-nowrap"
                  >
                    <Plus className="h-3.5 w-3.5" aria-hidden="true" />
                    <span>Add Task</span>
                  </button>
                </div>
              </article>
            );
          })}
        </div>
      )}
    </div>
  );
}
