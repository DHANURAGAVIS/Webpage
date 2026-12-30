import { useMemo, useState } from 'react';
import {
  closestCorners,
  DndContext,
  DragEndEvent,
  DragOverEvent,
  DragOverlay,
  DragStartEvent,
  KeyboardSensor,
  PointerSensor,
  useSensor,
  useSensors,
} from '@dnd-kit/core';
import { arrayMove, sortableKeyboardCoordinates } from '@dnd-kit/sortable';
import { useTaskFlow } from '../../context/TaskFlowContext';
import { STATUSES } from '../../utils/constants';
import { filterAndSortTasks } from '../../utils/filterTasks';
import { Task, TaskStatus } from '../../types';
import { FilterBar } from '../layout/FilterBar';
import { KanbanColumn } from './KanbanColumn';
import { KanbanCardContent } from './KanbanCard';

export function BoardView() {
  const { state, filters, setSelectedTaskId, moveTask, reorderColumn } = useTaskFlow();
  const [activeTask, setActiveTask] = useState<Task | null>(null);
  const [overStatus, setOverStatus] = useState<TaskStatus | null>(null);

  const sensors = useSensors(
    useSensor(PointerSensor, {
      activationConstraint: { distance: 5 },
    }),
    useSensor(KeyboardSensor, {
      coordinateGetter: sortableKeyboardCoordinates,
    })
  );

  const visibleTasks = useMemo(
    () => filterAndSortTasks(state.tasks, filters),
    [state.tasks, filters]
  );

  const grouped = useMemo(() => {
    const map: Record<TaskStatus, Task[]> = {
      backlog: [],
      todo: [],
      in_progress: [],
      in_review: [],
      done: [],
    };
    for (const task of visibleTasks) {
      map[task.status].push(task);
    }
    return map;
  }, [visibleTasks]);

  const resolveStatusFromOverId = (overId: string): TaskStatus | null => {
    if (overId.startsWith('col-')) {
      return overId.replace('col-', '') as TaskStatus;
    }
    const overTask = state.tasks.find((t) => t.id === overId);
    return overTask ? overTask.status : null;
  };

  const handleDragStart = (event: DragStartEvent) => {
    const task = state.tasks.find((t) => t.id === String(event.active.id)) ?? null;
    setActiveTask(task);
    setOverStatus(task?.status ?? null);
  };

  const handleDragOver = (event: DragOverEvent) => {
    if (!event.over) {
      setOverStatus(null);
      return;
    }
    setOverStatus(resolveStatusFromOverId(String(event.over.id)));
  };

  const handleDragCancel = () => {
    setActiveTask(null);
    setOverStatus(null);
  };

  const handleDragEnd = (event: DragEndEvent) => {
    const { active, over } = event;
    setActiveTask(null);
    setOverStatus(null);
    if (!over) return;

    const activeId = String(active.id);
    const overId = String(over.id);

    const dragged = state.tasks.find((t) => t.id === activeId);
    if (!dragged) return;

    const targetStatus = resolveStatusFromOverId(overId);
    if (!targetStatus) return;

    if (dragged.status === targetStatus) {
      if (overId.startsWith('col-') || activeId === overId) return;
      const colIds = grouped[targetStatus].map((t) => t.id);
      const oldIndex = colIds.indexOf(activeId);
      const newIndex = colIds.indexOf(overId);
      if (oldIndex === -1 || newIndex === -1 || oldIndex === newIndex) return;
      reorderColumn(targetStatus, arrayMove(colIds, oldIndex, newIndex));
    } else {
      const targetList = grouped[targetStatus];
      const overIndex = overId.startsWith('col-')
        ? targetList.length
        : targetList.findIndex((t) => t.id === overId);
      moveTask(activeId, targetStatus, overIndex >= 0 ? overIndex : targetList.length);
    }
  };

  return (
    <div className="flex h-full min-h-0 flex-col">
      <FilterBar totalCount={state.tasks.length} visibleCount={visibleTasks.length} />

      <div className="flex-1 min-h-0 overflow-x-auto overflow-y-hidden p-3 sm:p-4">
        <DndContext
          sensors={sensors}
          collisionDetection={closestCorners}
          onDragStart={handleDragStart}
          onDragOver={handleDragOver}
          onDragCancel={handleDragCancel}
          onDragEnd={handleDragEnd}
        >
          <div className="flex h-full items-stretch gap-3 snap-x snap-mandatory sm:snap-none">
            {STATUSES.map((status) => (
              <KanbanColumn
                key={status.id}
                status={status}
                tasks={grouped[status.id]}
                isOver={overStatus === status.id && activeTask !== null}
                onOpenTask={(id) => setSelectedTaskId(id)}
              />
            ))}
            {/* Trailing spacer so horizontal scroll padding feels even */}
            <div className="w-1 shrink-0" aria-hidden="true" />
          </div>

          <DragOverlay dropAnimation={{ duration: 180, easing: 'cubic-bezier(0.18, 0.67, 0.6, 1.22)' }}>
            {activeTask ? (
              <div className="w-[288px]">
                <KanbanCardContent task={activeTask} isOverlay />
              </div>
            ) : null}
          </DragOverlay>
        </DndContext>
      </div>
    </div>
  );
}

