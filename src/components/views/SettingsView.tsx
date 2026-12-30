import React, { useRef, useState } from 'react';
import {
  Download,
  Monitor,
  Moon,
  Plus,
  RotateCcw,
  Sun,
  Trash2,
  Upload,
} from 'lucide-react';
import { useTaskFlow } from '../../context/TaskFlowContext';
import { ThemeMode } from '../../types';
import { PROJECT_COLORS } from '../../utils/constants';
import { Avatar } from '../ui/Avatar';

export function SettingsView() {
  const {
    state,
    updateSettings,
    addMember,
    deleteProject,
    setCreateProjectModalOpen,
    exportData,
    importData,
    resetDemoData,
    notify,
  } = useTaskFlow();

  const [inviteOpen, setInviteOpen] = useState(false);
  const [memberName, setMemberName] = useState('');
  const [memberEmail, setMemberEmail] = useState('');
  const [memberRole, setMemberRole] = useState('');
  const [confirmReset, setConfirmReset] = useState(false);
  const fileRef = useRef<HTMLInputElement>(null);

  const handleExport = () => {
    const json = exportData();
    const blob = new Blob([json], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `taskflow-backup-${new Date().toISOString().slice(0, 10)}.json`;
    a.click();
    URL.revokeObjectURL(url);
    notify({ title: 'Workspace backup exported', tone: 'success' });
  };

  const handleImportFile = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      const res = importData(String(reader.result ?? ''));
      if (!res.ok) {
        notify({ title: 'Import failed', description: res.error, tone: 'danger' });
      }
    };
    reader.readAsText(file);
    e.target.value = '';
  };

  const handleInvite = (e: React.FormEvent) => {
    e.preventDefault();
    if (!memberName.trim() || !memberEmail.trim()) return;
    addMember({
      name: memberName,
      email: memberEmail,
      role: memberRole || 'Product Engineer',
      color: PROJECT_COLORS[state.members.length % PROJECT_COLORS.length],
    });
    setMemberName('');
    setMemberEmail('');
    setMemberRole('');
    setInviteOpen(false);
  };

  const themes: { id: ThemeMode; label: string; icon: React.ReactNode; previewClass: string }[] = [
    {
      id: 'light',
      label: 'Light',
      icon: <Sun className="h-3.5 w-3.5" />,
      previewClass: 'bg-[#f7f7f8] border-black/10',
    },
    {
      id: 'dark',
      label: 'Dark',
      icon: <Moon className="h-3.5 w-3.5" />,
      previewClass: 'bg-[#0c0d10] border-white/15',
    },
    {
      id: 'system',
      label: 'System',
      icon: <Monitor className="h-3.5 w-3.5" />,
      previewClass: 'bg-gradient-to-br from-[#f7f7f8] from-50% to-[#0c0d10] to-50% border-black/15',
    },
  ];

  return (
    <div className="h-full overflow-y-auto px-4 py-5 sm:px-6 sm:py-6">
      <div className="mx-auto max-w-[780px] space-y-6">
        <div>
          <h2 className="text-[20px] font-semibold tracking-[-0.02em] text-[var(--text-primary)]">
            Workspace Settings
          </h2>
          <p className="mt-0.5 text-[13px] text-[var(--text-tertiary)]">
            Customize appearance, card display density, team members, and local backups.
          </p>
        </div>

        {/* Appearance */}
        <section className="tf-card rounded-xl p-5">
          <h3 className="text-[13.5px] font-semibold text-[var(--text-primary)]">Appearance</h3>
          <p className="mt-0.5 text-[12px] text-[var(--text-tertiary)]">
            Choose a theme that matches your environment.
          </p>

          <div className="mt-4 grid grid-cols-3 gap-3">
            {themes.map((t) => {
              const active = state.settings.theme === t.id;
              return (
                <button
                  key={t.id}
                  type="button"
                  onClick={() => updateSettings({ theme: t.id })}
                  className={`rounded-lg border p-2.5 text-left transition-all ${
                    active
                      ? 'border-[var(--accent)] ring-2 ring-[var(--accent-ring)] bg-[var(--accent-subtle)]/30'
                      : 'border-[var(--border)] hover:border-[var(--border-strong)] bg-[var(--bg-app)]/50'
                  }`}
                >
                  <div className={`h-14 w-full rounded-md border ${t.previewClass} p-2 flex flex-col gap-1.5`}>
                    <div className="h-1.5 w-8 rounded-full bg-indigo-500/80" />
                    <div className="h-1.5 w-full rounded-full bg-zinc-400/35" />
                    <div className="h-1.5 w-2/3 rounded-full bg-zinc-400/25" />
                  </div>
                  <div className="mt-2 flex items-center gap-1.5 text-[12.5px] font-medium text-[var(--text-primary)]">
                    <span className="text-[var(--text-tertiary)]">{t.icon}</span>
                    {t.label}
                  </div>
                </button>
              );
            })}
          </div>

          <div className="mt-5 divide-y divide-[var(--border-subtle)] border-t border-[var(--border-subtle)] pt-1">
            {/* Density */}
            <div className="flex items-center justify-between gap-4 py-3">
              <div>
                <div className="text-[13px] font-medium text-[var(--text-primary)]">Card density</div>
                <div className="text-[12px] text-[var(--text-tertiary)]">
                  Adjust spacing on Kanban task cards.
                </div>
              </div>
              <div className="inline-flex rounded-md border border-[var(--border)] bg-[var(--bg-sidebar)] p-0.5">
                {(['comfortable', 'compact'] as const).map((d) => (
                  <button
                    key={d}
                    type="button"
                    onClick={() => updateSettings({ density: d })}
                    className={`rounded px-2.5 py-1 text-[12px] font-medium capitalize transition-colors ${
                      state.settings.density === d
                        ? 'bg-[var(--bg-surface)] text-[var(--text-primary)] shadow-[var(--shadow-xs)]'
                        : 'text-[var(--text-tertiary)] hover:text-[var(--text-primary)]'
                    }`}
                  >
                    {d}
                  </button>
                ))}
              </div>
            </div>

            {/* Toggle switches */}
            {[
              {
                key: 'showTaskIds' as const,
                label: 'Show task identifiers',
                desc: 'Display monospace IDs like TF-101 on Kanban cards.',
              },
              {
                key: 'showSubtaskProgress' as const,
                label: 'Show subtask progress',
                desc: 'Render completion bar and count when a task has subtasks.',
              },
              {
                key: 'showEstimates' as const,
                label: 'Show story point estimates',
                desc: 'Display effort badges in card footers.',
              },
            ].map((item) => {
              const checked = state.settings[item.key];
              return (
                <div key={item.key} className="flex items-center justify-between gap-4 py-3">
                  <div>
                    <div className="text-[13px] font-medium text-[var(--text-primary)]">{item.label}</div>
                    <div className="text-[12px] text-[var(--text-tertiary)]">{item.desc}</div>
                  </div>
                  <button
                    type="button"
                    role="switch"
                    aria-checked={checked}
                    onClick={() => updateSettings({ [item.key]: !checked })}
                    className={`relative h-5 w-9 shrink-0 rounded-full transition-colors ${
                      checked ? 'bg-[var(--accent)]' : 'bg-[var(--border-strong)]'
                    }`}
                  >
                    <span
                      className={`absolute top-0.5 left-0.5 h-4 w-4 rounded-full bg-white shadow-sm transition-transform ${
                        checked ? 'translate-x-4' : 'translate-x-0'
                      }`}
                    />
                  </button>
                </div>
              );
            })}
          </div>
        </section>

        {/* Projects */}
        <section className="tf-card rounded-xl p-5">
          <div className="flex items-center justify-between gap-2">
            <div>
              <h3 className="text-[13.5px] font-semibold text-[var(--text-primary)]">Projects</h3>
              <p className="mt-0.5 text-[12px] text-[var(--text-tertiary)]">
                Organize tasks across product tracks.
              </p>
            </div>
            <button
              type="button"
              onClick={() => setCreateProjectModalOpen(true)}
              className="inline-flex h-7 items-center gap-1 rounded-md border border-[var(--border)] bg-[var(--bg-surface)] px-2.5 text-[12px] font-medium text-[var(--text-primary)] hover:border-[var(--border-strong)] transition-colors"
            >
              <Plus className="h-3.5 w-3.5" />
              New project
            </button>
          </div>
          <div className="mt-4 divide-y divide-[var(--border-subtle)] border-t border-[var(--border-subtle)]">
            {state.projects.map((p) => {
              const count = state.tasks.filter((t) => t.projectId === p.id).length;
              return (
                <div key={p.id} className="flex items-center justify-between gap-3 py-2.5">
                  <div className="flex min-w-0 items-center gap-2.5">
                    <span
                      style={{ backgroundColor: p.color }}
                      className="h-2.5 w-2.5 rounded-full shrink-0"
                    />
                    <div className="min-w-0">
                      <div className="flex items-center gap-2">
                        <span className="truncate text-[13px] font-medium text-[var(--text-primary)]">
                          {p.name}
                        </span>
                        <span className="font-mono-id rounded bg-[var(--bg-subtle)] px-1.5 py-[1px] text-[10px] text-[var(--text-tertiary)]">
                          {p.key}
                        </span>
                      </div>
                      <div className="truncate text-[11.5px] text-[var(--text-tertiary)]">
                        {p.description || 'No description'}
                      </div>
                    </div>
                  </div>
                  <div className="flex items-center gap-2 shrink-0">
                    <span className="tabular-nums text-[11.5px] text-[var(--text-tertiary)]">
                      {count} task{count === 1 ? '' : 's'}
                    </span>
                    {state.projects.length > 1 && (
                      <button
                        type="button"
                        onClick={() => deleteProject(p.id)}
                        aria-label={`Delete ${p.name}`}
                        className="inline-flex h-7 w-7 items-center justify-center rounded-md text-[var(--text-tertiary)] hover:bg-[var(--danger-subtle)] hover:text-[var(--danger)] transition-colors"
                      >
                        <Trash2 className="h-3.5 w-3.5" />
                      </button>
                    )}
                  </div>
                </div>
              );
            })}
          </div>
        </section>

        {/* Team Members */}
        <section className="tf-card rounded-xl p-5">
          <div className="flex items-center justify-between gap-2">
            <div>
              <h3 className="text-[13.5px] font-semibold text-[var(--text-primary)]">Team</h3>
              <p className="mt-0.5 text-[12px] text-[var(--text-tertiary)]">
                {state.members.length} active contributors in this workspace.
              </p>
            </div>
            <button
              type="button"
              onClick={() => setInviteOpen((v) => !v)}
              className="inline-flex h-7 items-center gap-1 rounded-md border border-[var(--border)] bg-[var(--bg-surface)] px-2.5 text-[12px] font-medium text-[var(--text-primary)] hover:border-[var(--border-strong)] transition-colors"
            >
              <Plus className="h-3.5 w-3.5" />
              Add member
            </button>
          </div>

          {inviteOpen && (
            <form
              onSubmit={handleInvite}
              className="mt-3 grid grid-cols-1 sm:grid-cols-3 gap-2 rounded-lg border border-[var(--border)] bg-[var(--bg-app)] p-3 animate-scale-in"
            >
              <input
                type="text"
                required
                value={memberName}
                onChange={(e) => setMemberName(e.target.value)}
                placeholder="Full name"
                className="h-8 rounded-md border border-[var(--border)] bg-[var(--bg-surface)] px-2.5 text-[12.5px] text-[var(--text-primary)] placeholder:text-[var(--text-muted)] focus:border-[var(--accent)] focus:outline-none"
              />
              <input
                type="email"
                required
                value={memberEmail}
                onChange={(e) => setMemberEmail(e.target.value)}
                placeholder="name@company.com"
                className="h-8 rounded-md border border-[var(--border)] bg-[var(--bg-surface)] px-2.5 text-[12.5px] text-[var(--text-primary)] placeholder:text-[var(--text-muted)] focus:border-[var(--accent)] focus:outline-none"
              />
              <div className="flex gap-1.5">
                <input
                  type="text"
                  value={memberRole}
                  onChange={(e) => setMemberRole(e.target.value)}
                  placeholder="Role"
                  className="h-8 min-w-0 flex-1 rounded-md border border-[var(--border)] bg-[var(--bg-surface)] px-2.5 text-[12.5px] text-[var(--text-primary)] placeholder:text-[var(--text-muted)] focus:border-[var(--accent)] focus:outline-none"
                />
                <button
                  type="submit"
                  className="h-8 shrink-0 rounded-md bg-[var(--accent)] px-3 text-[12px] font-medium text-white hover:bg-[var(--accent-hover)] transition-colors"
                >
                  Add
                </button>
              </div>
            </form>
          )}

          <div className="mt-4 divide-y divide-[var(--border-subtle)] border-t border-[var(--border-subtle)]">
            {state.members.map((m) => (
              <div key={m.id} className="flex items-center justify-between gap-3 py-2.5">
                <div className="flex items-center gap-2.5 min-w-0">
                  <Avatar member={m} size={28} />
                  <div className="min-w-0">
                    <div className="truncate text-[13px] font-medium text-[var(--text-primary)]">{m.name}</div>
                    <div className="truncate text-[11.5px] text-[var(--text-tertiary)]">{m.email}</div>
                  </div>
                </div>
                <span className="rounded-md bg-[var(--bg-subtle)] px-2 py-0.5 text-[11px] font-medium text-[var(--text-secondary)]">
                  {m.role}
                </span>
              </div>
            ))}
          </div>
        </section>

        {/* Data & Backup */}
        <section className="tf-card rounded-xl p-5">
          <h3 className="text-[13.5px] font-semibold text-[var(--text-primary)]">Data & backup</h3>
          <p className="mt-0.5 text-[12px] text-[var(--text-tertiary)]">
            All data persists automatically in your browser. Export a snapshot anytime.
          </p>
          <div className="mt-4 flex flex-wrap items-center gap-2">
            <button
              type="button"
              onClick={handleExport}
              className="inline-flex h-8 items-center gap-1.5 rounded-md border border-[var(--border)] bg-[var(--bg-surface)] px-3 text-[12px] font-medium text-[var(--text-primary)] hover:border-[var(--border-strong)] transition-colors"
            >
              <Download className="h-3.5 w-3.5" />
              Export JSON
            </button>
            <button
              type="button"
              onClick={() => fileRef.current?.click()}
              className="inline-flex h-8 items-center gap-1.5 rounded-md border border-[var(--border)] bg-[var(--bg-surface)] px-3 text-[12px] font-medium text-[var(--text-primary)] hover:border-[var(--border-strong)] transition-colors"
            >
              <Upload className="h-3.5 w-3.5" />
              Import JSON
            </button>
            <input ref={fileRef} type="file" accept=".json,application/json" onChange={handleImportFile} className="hidden" />

            <div className="ml-auto">
              {confirmReset ? (
                <div className="flex items-center gap-1.5">
                  <button
                    type="button"
                    onClick={() => {
                      resetDemoData();
                      setConfirmReset(false);
                    }}
                    className="inline-flex h-8 items-center gap-1.5 rounded-md bg-[var(--danger)] px-3 text-[12px] font-medium text-white hover:opacity-90 transition-opacity"
                  >
                    Confirm reset
                  </button>
                  <button
                    type="button"
                    onClick={() => setConfirmReset(false)}
                    className="inline-flex h-8 items-center rounded-md px-2.5 text-[12px] text-[var(--text-tertiary)] hover:bg-[var(--bg-subtle)]"
                  >
                    Cancel
                  </button>
                </div>
              ) : (
                <button
                  type="button"
                  onClick={() => setConfirmReset(true)}
                  className="inline-flex h-8 items-center gap-1.5 rounded-md border border-[var(--danger)]/35 bg-[var(--danger-subtle)] px-3 text-[12px] font-medium text-[var(--danger)] hover:bg-[var(--danger)]/20 transition-colors"
                >
                  <RotateCcw className="h-3.5 w-3.5" />
                  Reset demo data
                </button>
              )}
            </div>
          </div>
        </section>
      </div>
    </div>
  );
}

