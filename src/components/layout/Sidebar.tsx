import React from 'react';
import {
  Calendar,
  ChevronDown,
  Inbox,
  Kanban,
  Keyboard,
  LayoutDashboard,
  ListChecks,
  Moon,
  PanelLeftClose,
  PanelLeftOpen,
  Plus,
  Search,
  Settings,
  Sun,
  X,
} from 'lucide-react';
import { useTaskFlow } from '../../context/TaskFlowContext';
import { ViewId } from '../../types';
import { BrandMark } from '../ui/Glyphs';
import { Avatar } from '../ui/Avatar';
import { Dropdown } from '../ui/Dropdown';

const PRIMARY_NAV: { id: ViewId; label: string; icon: React.ComponentType<{ className?: string }>; shortcut?: string }[] = [
  { id: 'overview', label: 'Dashboard', icon: LayoutDashboard, shortcut: '1' },
  { id: 'board', label: 'Board', icon: Kanban, shortcut: '2' },
  { id: 'list', label: 'List', icon: ListChecks, shortcut: '3' },
  { id: 'calendar', label: 'Calendar', icon: Calendar, shortcut: '4' },
  { id: 'inbox', label: 'Inbox', icon: Inbox, shortcut: '5' },
];

export function Sidebar() {
  const {
    state,
    activeView,
    setActiveView,
    filters,
    setFilters,
    unreadInboxCount,
    setCommandPaletteOpen,
    setCreateProjectModalOpen,
    setShortcutsModalOpen,
    mobileSidebarOpen,
    setMobileSidebarOpen,
    updateSettings,
    resolvedTheme,
    toggleTheme,
  } = useTaskFlow();

  const collapsed = state.settings.sidebarCollapsed && !mobileSidebarOpen;
  const activeWorkspace =
    state.workspaces.find((w) => w.id === state.settings.activeWorkspaceId) ?? state.workspaces[0];
  const currentUser = state.members.find((m) => m.id === state.settings.currentUserId) ?? state.members[0];

  const handleSelectView = (view: ViewId) => {
    setActiveView(view);
    setMobileSidebarOpen(false);
  };

  const handleSelectProject = (projectId: string | null) => {
    setFilters((prev) => ({ ...prev, projectId }));
    if (activeView === 'inbox' || activeView === 'settings' || activeView === 'overview') {
      setActiveView('board');
    }
    setMobileSidebarOpen(false);
  };

  const projectOpenCount = (projectId: string) =>
    state.tasks.filter((t) => t.projectId === projectId && t.status !== 'done').length;

  const sidebarBody = (
    <div className="flex h-full flex-col bg-[var(--bg-sidebar)] border-r border-[var(--border)] select-none">
      {/* Workspace header — fixed 48px matching TopBar */}
      <div
        className={`flex h-12 shrink-0 items-center border-b border-[var(--border-subtle)] ${
          collapsed ? 'justify-center px-2' : 'justify-between px-3'
        }`}
      >
        <Dropdown
          align="left"
          widthClass="w-56"
          header="Workspaces"
          value={activeWorkspace.id}
          onSelect={(id) => {
            if (id === '__new_project') {
              setCreateProjectModalOpen(true);
            } else {
              updateSettings({ activeWorkspaceId: id });
            }
          }}
          options={[
            ...state.workspaces.map((ws) => ({
              value: ws.id,
              label: ws.name,
              description: ws.plan,
              icon: (
                <span
                  style={{ backgroundColor: ws.color }}
                  className="inline-flex h-5 w-5 items-center justify-center rounded-[5px] text-[10px] font-semibold text-white"
                >
                  {ws.initials}
                </span>
              ),
            })),
            {
              value: '__new_project',
              label: 'New project',
              icon: <Plus className="h-3.5 w-3.5 text-[var(--text-tertiary)]" />,
              dividerAbove: true,
            },
          ]}
          trigger={
            <button
              type="button"
              className={`group flex items-center gap-2 rounded-md px-1.5 py-1 transition-colors hover:bg-[var(--bg-subtle)] ${
                collapsed ? 'justify-center' : 'max-w-[172px]'
              }`}
              title={activeWorkspace.name}
            >
              <BrandMark size={20} />
              {!collapsed && (
                <>
                  <span className="truncate text-[13px] font-semibold tracking-[-0.015em] text-[var(--text-primary)]">
                    {activeWorkspace.name}
                  </span>
                  <ChevronDown className="h-3.5 w-3.5 shrink-0 text-[var(--text-tertiary)] transition-colors group-hover:text-[var(--text-primary)]" />
                </>
              )}
            </button>
          }
        />

        {/* Collapse / mobile close button */}
        {mobileSidebarOpen ? (
          <button
            type="button"
            onClick={() => setMobileSidebarOpen(false)}
            aria-label="Close sidebar"
            className="inline-flex h-7 w-7 items-center justify-center rounded-md text-[var(--text-tertiary)] hover:bg-[var(--bg-subtle)] hover:text-[var(--text-primary)] transition-colors"
          >
            <X className="h-4 w-4" />
          </button>
        ) : (
          !collapsed && (
            <button
              type="button"
              onClick={() => updateSettings({ sidebarCollapsed: true })}
              aria-label="Collapse sidebar"
              title="Collapse sidebar"
              className="hidden md:inline-flex h-7 w-7 items-center justify-center rounded-md text-[var(--text-tertiary)] hover:bg-[var(--bg-subtle)] hover:text-[var(--text-primary)] transition-colors"
            >
              <PanelLeftClose className="h-3.5 w-3.5" />
            </button>
          )
        )}
      </div>

      {/* Quick Search / Command Palette Trigger */}
      <div className={`shrink-0 pt-3 pb-2 ${collapsed ? 'px-2' : 'px-3'}`}>
        <button
          type="button"
          onClick={() => {
            setCommandPaletteOpen(true);
            setMobileSidebarOpen(false);
          }}
          title="Search or jump to... (Cmd+K)"
          className={`flex h-8 w-full items-center rounded-md border border-[var(--border)] bg-[var(--bg-surface)] text-[var(--text-tertiary)] shadow-[var(--shadow-xs)] transition-colors hover:border-[var(--border-strong)] hover:text-[var(--text-secondary)] ${
            collapsed ? 'justify-center px-0' : 'justify-between px-2.5'
          }`}
        >
          <span className="flex items-center gap-2 min-w-0">
            <Search className="h-3.5 w-3.5 shrink-0" />
            {!collapsed && <span className="text-[12.5px] truncate">Search...</span>}
          </span>
          {!collapsed && (
            <kbd className="font-mono-id rounded-[4px] border border-[var(--border)] bg-[var(--bg-subtle)] px-1.5 py-[1px] text-[10px] font-medium text-[var(--text-tertiary)]">
              ⌘K
            </kbd>
          )}
        </button>
      </div>

      {/* Scrollable Navigation */}
      <nav aria-label="Primary navigation" className="flex-1 overflow-y-auto px-2 pb-3 pt-1">
        {/* Main views */}
        <div className="space-y-0.5">
          {PRIMARY_NAV.map((item) => {
            const Icon = item.icon;
            const isActive = activeView === item.id;
            const showBadge = item.id === 'inbox' && unreadInboxCount > 0;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => handleSelectView(item.id)}
                title={collapsed ? item.label : undefined}
                aria-current={isActive ? 'page' : undefined}
                className={`group relative flex h-8 w-full items-center rounded-md text-[13px] transition-colors ${
                  collapsed ? 'justify-center px-0' : 'gap-2.5 px-2.5'
                } ${
                  isActive
                    ? 'bg-[var(--bg-surface)] text-[var(--text-primary)] font-medium shadow-[var(--shadow-xs)] ring-1 ring-[var(--border)]'
                    : 'text-[var(--text-secondary)] hover:bg-[var(--bg-subtle)] hover:text-[var(--text-primary)]'
                }`}
              >
                <Icon
                  className={`h-[15px] w-[15px] shrink-0 transition-colors ${
                    isActive
                      ? 'text-[var(--accent)]'
                      : 'text-[var(--text-tertiary)] group-hover:text-[var(--text-secondary)]'
                  }`}
                />
                {!collapsed && (
                  <>
                    <span className="flex-1 truncate text-left">{item.label}</span>
                    {showBadge ? (
                      <span className="tabular-nums inline-flex h-[18px] min-w-[18px] items-center justify-center rounded-full bg-[var(--accent)] px-1.5 text-[10px] font-semibold text-white">
                        {unreadInboxCount}
                      </span>
                    ) : (
                      <span className="font-mono-id text-[10px] text-[var(--text-muted)] opacity-0 transition-opacity group-hover:opacity-100">
                        {item.shortcut}
                      </span>
                    )}
                  </>
                )}
                {collapsed && showBadge && (
                  <span className="absolute right-1.5 top-1.5 h-2 w-2 rounded-full bg-[var(--accent)] ring-2 ring-[var(--bg-sidebar)]" />
                )}
              </button>
            );
          })}
        </div>

        {/* Projects section */}
        <div className="mt-5">
          {!collapsed ? (
            <div className="mb-1 flex items-center justify-between px-2.5">
              <span className="text-[10.5px] font-semibold uppercase tracking-[0.06em] text-[var(--text-tertiary)]">
                Projects
              </span>
              <button
                type="button"
                onClick={() => setCreateProjectModalOpen(true)}
                aria-label="Create project"
                title="Create project"
                className="inline-flex h-5 w-5 items-center justify-center rounded text-[var(--text-tertiary)] hover:bg-[var(--bg-subtle)] hover:text-[var(--text-primary)] transition-colors"
              >
                <Plus className="h-3.5 w-3.5" />
              </button>
            </div>
          ) : (
            <div className="mx-2 my-2 h-px bg-[var(--border-subtle)]" />
          )}

          <div className="space-y-0.5">
            {!collapsed && (
              <button
                type="button"
                onClick={() => handleSelectProject(null)}
                className={`flex h-7 w-full items-center gap-2.5 rounded-md px-2.5 text-[12.5px] transition-colors ${
                  filters.projectId === null && (activeView === 'board' || activeView === 'list' || activeView === 'calendar')
                    ? 'text-[var(--text-primary)] font-medium bg-[var(--bg-subtle)]/70'
                    : 'text-[var(--text-secondary)] hover:bg-[var(--bg-subtle)] hover:text-[var(--text-primary)]'
                }`}
              >
                <span className="h-2 w-2 rounded-[2px] border border-[var(--text-tertiary)]/60 shrink-0" />
                <span className="flex-1 truncate text-left">All projects</span>
                <span className="tabular-nums text-[11px] text-[var(--text-tertiary)]">
                  {state.tasks.filter((t) => t.status !== 'done').length}
                </span>
              </button>
            )}

            {state.projects.map((project) => {
              const isSelected = filters.projectId === project.id;
              const openCount = projectOpenCount(project.id);
              return (
                <button
                  key={project.id}
                  type="button"
                  onClick={() => handleSelectProject(isSelected ? null : project.id)}
                  title={collapsed ? `${project.name} (${openCount} open)` : undefined}
                  className={`flex h-7 w-full items-center rounded-md text-[12.5px] transition-colors ${
                    collapsed ? 'justify-center px-0' : 'gap-2.5 px-2.5'
                  } ${
                    isSelected
                      ? 'bg-[var(--accent-subtle)] text-[var(--accent-text)] font-medium'
                      : 'text-[var(--text-secondary)] hover:bg-[var(--bg-subtle)] hover:text-[var(--text-primary)]'
                  }`}
                >
                  <span
                    style={{ backgroundColor: project.color }}
                    className={`h-2 w-2 rounded-full shrink-0 ${isSelected ? 'ring-2 ring-[var(--accent-ring)]' : ''}`}
                  />
                  {!collapsed && (
                    <>
                      <span className="flex-1 truncate text-left">{project.name}</span>
                      <span
                        className={`tabular-nums text-[11px] ${
                          isSelected ? 'text-[var(--accent-text)]' : 'text-[var(--text-tertiary)]'
                        }`}
                      >
                        {openCount}
                      </span>
                    </>
                  )}
                </button>
              );
            })}
          </div>
        </div>
      </nav>

      {/* Bottom utilities & profile */}
      <div className="shrink-0 border-t border-[var(--border-subtle)] p-2 space-y-0.5">
        {collapsed && (
          <button
            type="button"
            onClick={() => updateSettings({ sidebarCollapsed: false })}
            aria-label="Expand sidebar"
            title="Expand sidebar"
            className="hidden md:flex h-8 w-full items-center justify-center rounded-md text-[var(--text-tertiary)] hover:bg-[var(--bg-subtle)] hover:text-[var(--text-primary)] transition-colors"
          >
            <PanelLeftOpen className="h-3.5 w-3.5" />
          </button>
        )}

        <button
          type="button"
          onClick={() => handleSelectView('settings')}
          title={collapsed ? 'Settings' : undefined}
          className={`flex h-8 w-full items-center rounded-md text-[12.5px] transition-colors ${
            collapsed ? 'justify-center px-0' : 'gap-2.5 px-2.5'
          } ${
            activeView === 'settings'
              ? 'bg-[var(--bg-surface)] text-[var(--text-primary)] font-medium shadow-[var(--shadow-xs)] ring-1 ring-[var(--border)]'
              : 'text-[var(--text-secondary)] hover:bg-[var(--bg-subtle)] hover:text-[var(--text-primary)]'
          }`}
        >
          <Settings
            className={`h-[15px] w-[15px] shrink-0 transition-colors ${
              activeView === 'settings' ? 'text-[var(--accent)]' : 'text-[var(--text-tertiary)]'
            }`}
          />
          {!collapsed && <span className="flex-1 truncate text-left">Settings</span>}
        </button>

        <div className={`flex items-center ${collapsed ? 'flex-col gap-0.5 pt-1' : 'justify-between gap-1 pt-1 px-1'}`}>
          {!collapsed ? (
            <Dropdown
              align="left"
              placement="top"
              widthClass="w-52"
              header="Signed in as"
              value={currentUser.id}
              onSelect={(val) => {
                if (val === '__settings') {
                  handleSelectView('settings');
                } else if (val === '__shortcuts') {
                  setShortcutsModalOpen(true);
                } else {
                  updateSettings({ currentUserId: val });
                }
              }}
              options={[
                ...state.members.map((m) => ({
                  value: m.id,
                  label: m.name,
                  description: m.role,
                  icon: <Avatar member={m} size={18} />,
                })),
                {
                  value: '__shortcuts',
                  label: 'Keyboard shortcuts',
                  icon: <Keyboard className="h-3.5 w-3.5 text-[var(--text-tertiary)]" />,
                  dividerAbove: true,
                },
                {
                  value: '__settings',
                  label: 'Workspace settings',
                  icon: <Settings className="h-3.5 w-3.5 text-[var(--text-tertiary)]" />,
                },
              ]}
              trigger={
                <button
                  type="button"
                  className="flex min-w-0 flex-1 items-center gap-2 rounded-md px-1.5 py-1 hover:bg-[var(--bg-subtle)] transition-colors"
                >
                  <Avatar member={currentUser} size={22} />
                  <div className="min-w-0 text-left">
                    <div className="truncate text-[12px] font-medium text-[var(--text-primary)] leading-tight">
                      {currentUser.name}
                    </div>
                    <div className="truncate text-[10.5px] text-[var(--text-tertiary)] leading-tight">
                      {currentUser.role}
                    </div>
                  </div>
                </button>
              }
            />
          ) : (
            <Avatar member={currentUser} size={24} />
          )}

          <button
            type="button"
            onClick={toggleTheme}
            aria-label={`Switch to ${resolvedTheme === 'dark' ? 'light' : 'dark'} theme`}
            title={`Switch to ${resolvedTheme === 'dark' ? 'light' : 'dark'} theme`}
            className="inline-flex h-7 w-7 shrink-0 items-center justify-center rounded-md text-[var(--text-tertiary)] hover:bg-[var(--bg-subtle)] hover:text-[var(--text-primary)] transition-colors"
          >
            {resolvedTheme === 'dark' ? <Sun className="h-3.5 w-3.5" /> : <Moon className="h-3.5 w-3.5" />}
          </button>
        </div>
      </div>
    </div>
  );

  return (
    <>
      {/* Desktop sidebar */}
      <aside
        className="hidden md:block shrink-0 h-full transition-[width] duration-200 ease-out"
        style={{ width: collapsed ? 'var(--sidebar-w-collapsed)' : 'var(--sidebar-w)' }}
      >
        {sidebarBody}
      </aside>

      {/* Mobile slide-over drawer */}
      {mobileSidebarOpen && (
        <div className="fixed inset-0 z-50 flex md:hidden">
          <div
            className="animate-fade-in fixed inset-0 bg-[var(--bg-overlay)] backdrop-blur-[2px]"
            onClick={() => setMobileSidebarOpen(false)}
          />
          <aside className="relative z-10 h-full w-[264px] max-w-[82vw] shadow-2xl">
            {sidebarBody}
          </aside>
        </div>
      )}
    </>
  );
}
