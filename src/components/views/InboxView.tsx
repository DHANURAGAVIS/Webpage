import { useMemo, useState } from 'react';
import { Archive, Check, CheckCircle2, Inbox as InboxIcon, MessageSquare, AtSign, ArrowRightCircle, Clock, UserCheck } from 'lucide-react';
import { useTaskFlow } from '../../context/TaskFlowContext';
import { formatRelativeTime } from '../../utils/dates';
import { Avatar } from '../ui/Avatar';
import { InboxItem } from '../../types';

const TYPE_ICON: Record<InboxItem['type'], React.ReactNode> = {
  comment: <MessageSquare className="h-3.5 w-3.5 text-[var(--info)]" />,
  mention: <AtSign className="h-3.5 w-3.5 text-[var(--accent)]" />,
  status: <ArrowRightCircle className="h-3.5 w-3.5 text-[var(--success)]" />,
  due: <Clock className="h-3.5 w-3.5 text-[var(--warning)]" />,
  assigned: <UserCheck className="h-3.5 w-3.5 text-[var(--text-secondary)]" />,
};

export function InboxView() {
  const { state, markInboxRead, archiveInboxItem, setSelectedTaskId } = useTaskFlow();
  const [tab, setTab] = useState<'all' | 'unread'>('all');

  const items = useMemo(() => {
    return state.inbox
      .filter((i) => !i.archived && (tab === 'all' || !i.read))
      .sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime());
  }, [state.inbox, tab]);

  const unreadCount = state.inbox.filter((i) => !i.archived && !i.read).length;

  return (
    <div className="h-full overflow-y-auto px-4 py-5 sm:px-6">
      <div className="mx-auto max-w-[760px]">
        <div className="mb-4 flex items-center justify-between gap-3">
          <div className="inline-flex rounded-lg border border-[var(--border)] bg-[var(--bg-sidebar)] p-0.5">
            <button
              type="button"
              onClick={() => setTab('all')}
              className={`rounded-md px-3 py-1 text-[12px] font-medium transition-colors ${
                tab === 'all'
                  ? 'bg-[var(--bg-surface)] text-[var(--text-primary)] shadow-[var(--shadow-xs)]'
                  : 'text-[var(--text-tertiary)] hover:text-[var(--text-primary)]'
              }`}
            >
              All
            </button>
            <button
              type="button"
              onClick={() => setTab('unread')}
              className={`inline-flex items-center gap-1.5 rounded-md px-3 py-1 text-[12px] font-medium transition-colors ${
                tab === 'unread'
                  ? 'bg-[var(--bg-surface)] text-[var(--text-primary)] shadow-[var(--shadow-xs)]'
                  : 'text-[var(--text-tertiary)] hover:text-[var(--text-primary)]'
              }`}
            >
              Unread
              {unreadCount > 0 && (
                <span className="tabular-nums rounded-full bg-[var(--accent)] px-1.5 py-[0.5px] text-[10px] font-semibold text-white">
                  {unreadCount}
                </span>
              )}
            </button>
          </div>
          <span className="tabular-nums text-[12px] text-[var(--text-tertiary)]">
            {items.length} notification{items.length === 1 ? '' : 's'}
          </span>
        </div>

        {items.length === 0 ? (
          <div className="tf-card flex flex-col items-center justify-center rounded-xl py-16 px-6 text-center">
            <div className="flex h-10 w-10 items-center justify-center rounded-full bg-[var(--bg-subtle)] text-[var(--text-tertiary)]">
              {tab === 'unread' ? <CheckCircle2 className="h-5 w-5 text-[var(--success)]" /> : <InboxIcon className="h-5 w-5" />}
            </div>
            <h3 className="mt-3 text-[14px] font-semibold text-[var(--text-primary)]">
              {tab === 'unread' ? 'All caught up' : 'Your inbox is clear'}
            </h3>
            <p className="mt-1 max-w-sm text-[12.5px] text-[var(--text-tertiary)]">
              {tab === 'unread'
                ? 'No unread mentions, comments, or status transitions waiting for you.'
                : 'New updates from your team and upcoming task deadlines will appear here.'}
            </p>
          </div>
        ) : (
          <div className="tf-card divide-y divide-[var(--border-subtle)] overflow-hidden rounded-xl">
            {items.map((item) => {
              const actor = state.members.find((m) => m.id === item.actorId);
              const task = state.tasks.find((t) => t.id === item.taskId);
              return (
                <div
                  key={item.id}
                  onClick={() => {
                    markInboxRead(item.id, true);
                    if (task) setSelectedTaskId(task.id);
                  }}
                  className={`group flex cursor-pointer items-start gap-3 px-4 py-3.5 transition-colors hover:bg-[var(--bg-subtle)]/55 ${
                    !item.read ? 'bg-[var(--accent-subtle)]/25' : ''
                  }`}
                >
                  <div className="relative mt-0.5 shrink-0">
                    <Avatar member={actor} size={28} />
                    <span className="absolute -bottom-1 -right-1 flex h-4 w-4 items-center justify-center rounded-full bg-[var(--bg-surface)] ring-1 ring-[var(--border)]">
                      {TYPE_ICON[item.type]}
                    </span>
                  </div>

                  <div className="min-w-0 flex-1">
                    <div className="flex items-center gap-2">
                      {!item.read && (
                        <span className="h-1.5 w-1.5 shrink-0 rounded-full bg-[var(--accent)]" />
                      )}
                      <span className="text-[13px] font-medium text-[var(--text-primary)]">
                        {actor?.name ?? 'Teammate'}
                      </span>
                      <span className="font-mono-id text-[11px] text-[var(--text-tertiary)]">
                        {item.taskId}
                      </span>
                      <span className="ml-auto text-[11px] text-[var(--text-muted)] shrink-0">
                        {formatRelativeTime(item.createdAt)}
                      </span>
                    </div>
                    <p className="mt-0.5 text-[12.5px] text-[var(--text-secondary)] leading-relaxed">
                      {item.message}
                    </p>
                    {task && (
                      <div className="mt-1.5 inline-flex items-center rounded-md border border-[var(--border-subtle)] bg-[var(--bg-app)] px-2 py-0.5 text-[11.5px] text-[var(--text-secondary)]">
                        {task.title}
                      </div>
                    )}
                  </div>

                  <div
                    className="flex shrink-0 items-center gap-0.5 opacity-0 group-hover:opacity-100 focus-within:opacity-100 transition-opacity"
                    onClick={(e) => e.stopPropagation()}
                  >
                    <button
                      type="button"
                      onClick={() => markInboxRead(item.id, !item.read)}
                      title={item.read ? 'Mark unread' : 'Mark read'}
                      aria-label={item.read ? 'Mark unread' : 'Mark read'}
                      className="inline-flex h-7 w-7 items-center justify-center rounded-md text-[var(--text-tertiary)] hover:bg-[var(--bg-surface)] hover:text-[var(--text-primary)] transition-colors"
                    >
                      <Check className="h-3.5 w-3.5" />
                    </button>
                    <button
                      type="button"
                      onClick={() => archiveInboxItem(item.id)}
                      title="Archive"
                      aria-label="Archive notification"
                      className="inline-flex h-7 w-7 items-center justify-center rounded-md text-[var(--text-tertiary)] hover:bg-[var(--bg-surface)] hover:text-[var(--text-primary)] transition-colors"
                    >
                      <Archive className="h-3.5 w-3.5" />
                    </button>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>
    </div>
  );
}

