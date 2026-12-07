import { AlertCircle, X } from 'lucide-react';
import { FormEvent, useEffect, useState } from 'react';
import { Priority, StudyTask, Subject, TaskInput, TaskStatus } from '../types/planner';
import { addDaysToToday } from '../utils/storage';

interface TaskModalProps {
  isOpen: boolean;
  editingTask: StudyTask | null;
  subjects: Subject[];
  defaultDate?: string;
  defaultSubjectId?: string;
  onClose: () => void;
  onSave: (input: TaskInput, editingId?: string) => void;
  onOpenNewSubject: () => void;
}

export function TaskModal({
  isOpen,
  editingTask,
  subjects,
  defaultDate,
  defaultSubjectId,
  onClose,
  onSave,
  onOpenNewSubject,
}: TaskModalProps) {
  const [title, setTitle] = useState('');
  const [subjectId, setSubjectId] = useState('');
  const [date, setDate] = useState(addDaysToToday(0));
  const [priority, setPriority] = useState<Priority>('medium');
  const [status, setStatus] = useState<TaskStatus>('pending');
  const [notes, setNotes] = useState('');
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (!isOpen) return;
    if (editingTask) {
      setTitle(editingTask.title);
      setSubjectId(editingTask.subjectId);
      setDate(editingTask.date);
      setPriority(editingTask.priority);
      setStatus(editingTask.status);
      setNotes(editingTask.notes);
    } else {
      setTitle('');
      setSubjectId(defaultSubjectId || subjects[0]?.id || '');
      setDate(defaultDate || addDaysToToday(0));
      setPriority('medium');
      setStatus('pending');
      setNotes('');
    }
    setError(null);
  }, [isOpen, editingTask, subjects, defaultDate, defaultSubjectId]);

  useEffect(() => {
    if (!isOpen) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [isOpen, onClose]);

  if (!isOpen) return null;

  const handleSubmit = (e: FormEvent) => {
    e.preventDefault();
    const trimmedTitle = title.trim();

    if (!trimmedTitle) {
      setError('Please enter a task title.');
      return;
    }

    if (!subjectId) {
      setError('Please select a subject for this study task.');
      return;
    }

    if (!date) {
      setError('Please choose a study date.');
      return;
    }

    onSave(
      {
        title: trimmedTitle,
        subjectId,
        date,
        priority,
        status,
        notes: notes.trim(),
      },
      editingTask?.id
    );
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-[#181622]/40 backdrop-blur-[2px] p-4"
      role="dialog"
      aria-modal="true"
      aria-labelledby="task-modal-title"
    >
      <div className="w-full max-w-lg rounded-xl border border-[#E5E0F0] bg-white p-6 shadow-xl">
        <div className="flex items-center justify-between gap-4 pb-4 border-b border-[#EFEBF7]">
          <div>
            <h2 id="task-modal-title" className="text-lg font-semibold text-[#181622]">
              {editingTask ? 'Edit Study Task' : 'Add Study Task'}
            </h2>
            <p className="mt-0.5 text-xs text-[#6E6885]">
              {editingTask
                ? 'Modify task details, schedule date, or priority.'
                : 'Schedule a study assignment, reading, or exam review.'}
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close task dialog"
            className="rounded-lg p-1.5 text-[#6E6885] hover:bg-[#F4F1FA] hover:text-[#181622] transition-colors"
          >
            <X className="h-4.5 w-4.5" aria-hidden="true" />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="mt-5 space-y-4" noValidate>
          {error && (
            <div
              role="alert"
              className="flex items-center gap-2.5 rounded-lg border border-[#FECACA] bg-[#FEF2F2] px-3.5 py-2.5 text-xs font-medium text-[#B91C1C]"
            >
              <AlertCircle className="h-4 w-4 shrink-0" aria-hidden="true" />
              <span>{error}</span>
            </div>
          )}

          <div>
            <label htmlFor="task-title" className="block text-xs font-semibold text-[#2E2A3F]">
              Task Title <span className="text-[#DC2626]">*</span>
            </label>
            <input
              id="task-title"
              type="text"
              value={title}
              onChange={(e) => {
                setTitle(e.target.value);
                if (error) setError(null);
              }}
              placeholder="e.g. Complete Problem Set 4"
              autoFocus
              className="mt-1.5 w-full rounded-lg border border-[#DFD9EC] bg-white px-3.5 py-2.5 text-sm text-[#181622] placeholder:text-[#9892AD] focus:border-[#6D4AFF] focus:outline-none"
            />
          </div>

          <div>
            <div className="flex items-center justify-between">
              <label htmlFor="task-subject" className="block text-xs font-semibold text-[#2E2A3F]">
                Subject <span className="text-[#DC2626]">*</span>
              </label>
              {subjects.length === 0 && (
                <button
                  type="button"
                  onClick={() => {
                    onClose();
                    onOpenNewSubject();
                  }}
                  className="text-xs font-medium text-[#6D4AFF] hover:underline"
                >
                  + Create a subject first
                </button>
              )}
            </div>
            <select
              id="task-subject"
              value={subjectId}
              onChange={(e) => {
                setSubjectId(e.target.value);
                if (error) setError(null);
              }}
              disabled={subjects.length === 0}
              className="mt-1.5 w-full rounded-lg border border-[#DFD9EC] bg-white px-3.5 py-2.5 text-sm text-[#181622] focus:border-[#6D4AFF] focus:outline-none disabled:bg-[#F6F4FA] disabled:text-[#6E6885]"
            >
              {subjects.length === 0 ? (
                <option value="">No subjects available</option>
              ) : (
                subjects.map((subj) => (
                  <option key={subj.id} value={subj.id}>
                    {subj.code} — {subj.name}
                  </option>
                ))
              )}
            </select>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label htmlFor="task-date" className="block text-xs font-semibold text-[#2E2A3F]">
                Study Date <span className="text-[#DC2626]">*</span>
              </label>
              <input
                id="task-date"
                type="date"
                value={date}
                onChange={(e) => {
                  setDate(e.target.value);
                  if (error) setError(null);
                }}
                className="mt-1.5 w-full rounded-lg border border-[#DFD9EC] bg-white px-3.5 py-2.5 text-sm tabular-nums text-[#181622] focus:border-[#6D4AFF] focus:outline-none"
              />
            </div>

            <div>
              <span className="block text-xs font-semibold text-[#2E2A3F]">Priority</span>
              <div className="mt-1.5 grid grid-cols-3 gap-1 rounded-lg bg-[#F4F1FA] p-1">
                {(['low', 'medium', 'high'] as Priority[]).map((level) => {
                  const active = priority === level;
                  return (
                    <button
                      key={level}
                      type="button"
                      onClick={() => setPriority(level)}
                      className={`py-2 text-xs font-medium rounded-md capitalize transition-colors whitespace-nowrap ${
                        active
                          ? 'bg-white text-[#181622] shadow-xs'
                          : 'text-[#5B5670] hover:text-[#181622]'
                      }`}
                    >
                      {level}
                    </button>
                  );
                })}
              </div>
            </div>
          </div>

          {editingTask && (
            <div>
              <span className="block text-xs font-semibold text-[#2E2A3F]">Status</span>
              <div className="mt-1.5 grid grid-cols-2 gap-1 rounded-lg bg-[#F4F1FA] p-1">
                {(['pending', 'completed'] as TaskStatus[]).map((st) => {
                  const active = status === st;
                  return (
                    <button
                      key={st}
                      type="button"
                      onClick={() => setStatus(st)}
                      className={`py-2 text-xs font-medium rounded-md capitalize transition-colors whitespace-nowrap ${
                        active
                          ? 'bg-white text-[#181622] shadow-xs'
                          : 'text-[#5B5670] hover:text-[#181622]'
                      }`}
                    >
                      {st}
                    </button>
                  );
                })}
              </div>
            </div>
          )}

          <div>
            <label htmlFor="task-notes" className="block text-xs font-semibold text-[#2E2A3F]">
              Study Notes
            </label>
            <textarea
              id="task-notes"
              rows={3}
              value={notes}
              onChange={(e) => setNotes(e.target.value)}
              placeholder="Chapters, key topics, or assignment checklist..."
              className="mt-1.5 w-full rounded-lg border border-[#DFD9EC] bg-white px-3.5 py-2.5 text-sm text-[#181622] placeholder:text-[#9892AD] focus:border-[#6D4AFF] focus:outline-none resize-none"
            />
          </div>

          <div className="mt-6 flex items-center justify-end gap-3 pt-4 border-t border-[#EFEBF7]">
            <button
              type="button"
              onClick={onClose}
              className="px-4 py-2 text-sm font-medium text-[#4A455E] bg-white border border-[#E5E0F0] rounded-lg hover:bg-[#F8F6FC] transition-colors whitespace-nowrap shrink-0"
            >
              Cancel
            </button>
            <button
              type="submit"
              className="px-4 py-2 text-sm font-medium text-white bg-[#6D4AFF] rounded-lg hover:bg-[#5B38E8] transition-colors whitespace-nowrap shrink-0"
            >
              {editingTask ? 'Save Changes' : 'Add Task'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
