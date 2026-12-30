import React, { useEffect, useRef, useState } from 'react';
import { X } from 'lucide-react';
import { useTaskFlow } from '../../context/TaskFlowContext';
import { PROJECT_COLORS } from '../../utils/constants';

export function CreateProjectModal() {
  const { state, createProjectModalOpen, setCreateProjectModalOpen, createProject } = useTaskFlow();
  const [name, setName] = useState('');
  const [key, setKey] = useState('');
  const [description, setDescription] = useState('');
  const [color, setColor] = useState(PROJECT_COLORS[0]);
  const inputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    if (createProjectModalOpen) {
      setName('');
      setKey('');
      setDescription('');
      setColor(PROJECT_COLORS[state.projects.length % PROJECT_COLORS.length]);
      setTimeout(() => inputRef.current?.focus(), 30);
    }
  }, [createProjectModalOpen, state.projects.length]);

  if (!createProjectModalOpen) return null;

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!name.trim()) return;
    createProject({
      name,
      key: key || name.replace(/[^a-zA-Z]/g, '').slice(0, 3).toUpperCase() || 'PRJ',
      description,
      color,
      leadId: state.settings.currentUserId,
    });
    setCreateProjectModalOpen(false);
  };

  return (
    <div className="fixed inset-0 z-50 flex items-start justify-center px-4 pt-[14vh]">
      <div
        className="animate-fade-in fixed inset-0 bg-[var(--bg-overlay)] backdrop-blur-[2px]"
        onClick={() => setCreateProjectModalOpen(false)}
      />
      <form
        onSubmit={handleSubmit}
        role="dialog"
        aria-modal="true"
        aria-label="Create project"
        className="tf-modal animate-scale-in relative z-10 w-full max-w-[440px] overflow-hidden rounded-xl"
      >
        <div className="flex items-center justify-between border-b border-[var(--border-subtle)] px-4 py-3">
          <h3 className="text-[13.5px] font-semibold text-[var(--text-primary)]">New project</h3>
          <button
            type="button"
            onClick={() => setCreateProjectModalOpen(false)}
            aria-label="Close modal"
            className="inline-flex h-6 w-6 items-center justify-center rounded-md text-[var(--text-tertiary)] hover:bg-[var(--bg-subtle)] hover:text-[var(--text-primary)] transition-colors"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        <div className="space-y-3.5 px-4 py-4">
          <div className="grid grid-cols-[1fr_88px] gap-2.5">
            <div>
              <label className="mb-1 block text-[11.5px] font-medium text-[var(--text-secondary)]">
                Name
              </label>
              <input
                ref={inputRef}
                type="text"
                required
                value={name}
                onChange={(e) => {
                  setName(e.target.value);
                  if (!key) {
                    setKey(e.target.value.replace(/[^a-zA-Z]/g, '').slice(0, 3).toUpperCase());
                  }
                }}
                placeholder="e.g. Billing v2"
                className="h-8 w-full rounded-md border border-[var(--border)] bg-[var(--bg-surface)] px-2.5 text-[13px] text-[var(--text-primary)] placeholder:text-[var(--text-muted)] focus:border-[var(--accent)] focus:outline-none focus:ring-2 focus:ring-[var(--accent-ring)]"
              />
            </div>
            <div>
              <label className="mb-1 block text-[11.5px] font-medium text-[var(--text-secondary)]">
                Key
              </label>
              <input
                type="text"
                maxLength={4}
                value={key}
                onChange={(e) => setKey(e.target.value.toUpperCase())}
                placeholder="BIL"
                className="font-mono-id h-8 w-full rounded-md border border-[var(--border)] bg-[var(--bg-surface)] px-2.5 text-[12.5px] uppercase text-[var(--text-primary)] focus:border-[var(--accent)] focus:outline-none"
              />
            </div>
          </div>

          <div>
            <label className="mb-1 block text-[11.5px] font-medium text-[var(--text-secondary)]">
              Description
            </label>
            <input
              type="text"
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              placeholder="Short summary of goals and scope"
              className="h-8 w-full rounded-md border border-[var(--border)] bg-[var(--bg-surface)] px-2.5 text-[12.5px] text-[var(--text-primary)] placeholder:text-[var(--text-muted)] focus:border-[var(--accent)] focus:outline-none"
            />
          </div>

          <div>
            <label className="mb-1.5 block text-[11.5px] font-medium text-[var(--text-secondary)]">
              Color
            </label>
            <div className="flex items-center gap-2">
              {PROJECT_COLORS.map((hex) => (
                <button
                  key={hex}
                  type="button"
                  onClick={() => setColor(hex)}
                  style={{ backgroundColor: hex }}
                  aria-label={`Select color ${hex}`}
                  className={`h-6 w-6 rounded-full transition-transform ${
                    color === hex ? 'scale-110 ring-2 ring-offset-2 ring-[var(--accent)] ring-offset-[var(--bg-elevated)]' : 'opacity-80 hover:opacity-100'
                  }`}
                />
              ))}
            </div>
          </div>
        </div>

        <div className="flex items-center justify-end gap-2 border-t border-[var(--border-subtle)] bg-[var(--bg-app)]/55 px-4 py-2.5">
          <button
            type="button"
            onClick={() => setCreateProjectModalOpen(false)}
            className="h-7 rounded-md px-3 text-[12px] font-medium text-[var(--text-secondary)] hover:bg-[var(--bg-subtle)]"
          >
            Cancel
          </button>
          <button
            type="submit"
            disabled={!name.trim()}
            className="h-7 rounded-md bg-[var(--accent)] px-3 text-[12px] font-medium text-white disabled:opacity-45 hover:bg-[var(--accent-hover)] transition-colors"
          >
            Create project
          </button>
        </div>
      </form>
    </div>
  );
}

