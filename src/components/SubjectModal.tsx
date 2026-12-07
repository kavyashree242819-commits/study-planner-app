import { AlertCircle, Check, X } from 'lucide-react';
import { FormEvent, useEffect, useState } from 'react';
import { Subject, SubjectInput } from '../types/planner';
import { SUBJECT_COLOR_OPTIONS } from '../utils/storage';

interface SubjectModalProps {
  isOpen: boolean;
  editingSubject: Subject | null;
  existingSubjects: Subject[];
  onClose: () => void;
  onSave: (input: SubjectInput, editingId?: string) => void;
}

export function SubjectModal({
  isOpen,
  editingSubject,
  existingSubjects,
  onClose,
  onSave,
}: SubjectModalProps) {
  const [name, setName] = useState('');
  const [code, setCode] = useState('');
  const [instructor, setInstructor] = useState('');
  const [credits, setCredits] = useState('3');
  const [color, setColor] = useState(SUBJECT_COLOR_OPTIONS[0].value);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (!isOpen) return;
    if (editingSubject) {
      setName(editingSubject.name);
      setCode(editingSubject.code);
      setInstructor(editingSubject.instructor);
      setCredits(String(editingSubject.credits));
      setColor(editingSubject.color);
    } else {
      setName('');
      setCode('');
      setInstructor('');
      setCredits('3');
      setColor(SUBJECT_COLOR_OPTIONS[existingSubjects.length % SUBJECT_COLOR_OPTIONS.length].value);
    }
    setError(null);
  }, [isOpen, editingSubject, existingSubjects.length]);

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
    const trimmedName = name.trim();
    const trimmedCode = code.trim().toUpperCase();
    const trimmedInstructor = instructor.trim();
    const parsedCredits = Number(credits);

    if (!trimmedName) {
      setError('Please enter a subject name.');
      return;
    }

    if (trimmedName.length < 2) {
      setError('Subject name must be at least 2 characters long.');
      return;
    }

    const duplicate = existingSubjects.some(
      (s) =>
        s.id !== editingSubject?.id &&
        s.name.trim().toLowerCase() === trimmedName.toLowerCase()
    );
    if (duplicate) {
      setError('A subject with this name already exists.');
      return;
    }

    if (Number.isNaN(parsedCredits) || parsedCredits < 0 || parsedCredits > 12) {
      setError('Credits must be a number between 0 and 12.');
      return;
    }

    onSave(
      {
        name: trimmedName,
        code: trimmedCode || 'COURSE',
        instructor: trimmedInstructor || 'Staff',
        credits: parsedCredits,
        color,
      },
      editingSubject?.id
    );
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-[#181622]/40 backdrop-blur-[2px] p-4"
      role="dialog"
      aria-modal="true"
      aria-labelledby="subject-modal-title"
    >
      <div className="w-full max-w-lg rounded-xl border border-[#E5E0F0] bg-white p-6 shadow-xl">
        <div className="flex items-center justify-between gap-4 pb-4 border-b border-[#EFEBF7]">
          <div>
            <h2 id="subject-modal-title" className="text-lg font-semibold text-[#181622]">
              {editingSubject ? 'Edit Subject' : 'Add New Subject'}
            </h2>
            <p className="mt-0.5 text-xs text-[#6E6885]">
              {editingSubject
                ? 'Update course details and display accent.'
                : 'Add a college course to organize your study tasks.'}
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close subject dialog"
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
            <label htmlFor="subject-name" className="block text-xs font-semibold text-[#2E2A3F]">
              Subject Name <span className="text-[#DC2626]">*</span>
            </label>
            <input
              id="subject-name"
              type="text"
              value={name}
              onChange={(e) => {
                setName(e.target.value);
                if (error) setError(null);
              }}
              placeholder="e.g. Organic Chemistry II"
              autoFocus
              className="mt-1.5 w-full rounded-lg border border-[#DFD9EC] bg-white px-3.5 py-2.5 text-sm text-[#181622] placeholder:text-[#9892AD] focus:border-[#6D4AFF] focus:outline-none"
            />
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label htmlFor="subject-code" className="block text-xs font-semibold text-[#2E2A3F]">
                Course Code
              </label>
              <input
                id="subject-code"
                type="text"
                value={code}
                onChange={(e) => setCode(e.target.value)}
                placeholder="e.g. CHEM 202"
                maxLength={20}
                className="mt-1.5 w-full rounded-lg border border-[#DFD9EC] bg-white px-3.5 py-2.5 text-sm font-mono text-[#181622] placeholder:font-sans placeholder:text-[#9892AD] focus:border-[#6D4AFF] focus:outline-none"
              />
            </div>

            <div>
              <label
                htmlFor="subject-credits"
                className="block text-xs font-semibold text-[#2E2A3F]"
              >
                Credit Hours
              </label>
              <input
                id="subject-credits"
                type="number"
                min={0}
                max={12}
                step={1}
                value={credits}
                onChange={(e) => setCredits(e.target.value)}
                className="mt-1.5 w-full rounded-lg border border-[#DFD9EC] bg-white px-3.5 py-2.5 text-sm tabular-nums text-[#181622] focus:border-[#6D4AFF] focus:outline-none"
              />
            </div>
          </div>

          <div>
            <label
              htmlFor="subject-instructor"
              className="block text-xs font-semibold text-[#2E2A3F]"
            >
              Instructor
            </label>
            <input
              id="subject-instructor"
              type="text"
              value={instructor}
              onChange={(e) => setInstructor(e.target.value)}
              placeholder="e.g. Dr. Hannah Patel"
              className="mt-1.5 w-full rounded-lg border border-[#DFD9EC] bg-white px-3.5 py-2.5 text-sm text-[#181622] placeholder:text-[#9892AD] focus:border-[#6D4AFF] focus:outline-none"
            />
          </div>

          <div>
            <span className="block text-xs font-semibold text-[#2E2A3F]">Subject Color</span>
            <div className="mt-2 flex flex-wrap items-center gap-2.5">
              {SUBJECT_COLOR_OPTIONS.map((option) => {
                const selected = color === option.value;
                return (
                  <button
                    key={option.value}
                    type="button"
                    onClick={() => setColor(option.value)}
                    aria-label={option.label}
                    aria-pressed={selected}
                    title={option.label}
                    className={`flex h-8 w-8 items-center justify-center rounded-lg border transition-transform ${
                      selected
                        ? 'border-[#181622] scale-105 ring-2 ring-[#EDE9FE]'
                        : 'border-transparent hover:scale-105'
                    }`}
                    style={{ backgroundColor: option.value }}
                  >
                    {selected && <Check className="h-4 w-4 text-white" aria-hidden="true" />}
                  </button>
                );
              })}
            </div>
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
              {editingSubject ? 'Save Changes' : 'Create Subject'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
