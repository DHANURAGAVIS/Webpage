import { TaskFlowProvider, useTaskFlow } from './context/TaskFlowContext';
import { Sidebar } from './components/layout/Sidebar';
import { TopBar } from './components/layout/TopBar';
import { BoardView } from './components/board/BoardView';
import { OverviewView } from './components/views/OverviewView';
import { ListView } from './components/views/ListView';
import { CalendarView } from './components/views/CalendarView';
import { InboxView } from './components/views/InboxView';
import { SettingsView } from './components/views/SettingsView';
import { TaskDetailDrawer } from './components/modals/TaskDetailDrawer';
import { CreateTaskModal } from './components/modals/CreateTaskModal';
import { CreateProjectModal } from './components/modals/CreateProjectModal';
import { CommandPalette } from './components/modals/CommandPalette';
import { ShortcutsModal } from './components/modals/ShortcutsModal';
import { ToastContainer } from './components/ui/ToastContainer';

function AppShell() {
  const { activeView } = useTaskFlow();

  return (
    <div className="flex h-full w-full overflow-hidden bg-[var(--bg-app)] text-[var(--text-primary)]">
      <Sidebar />

      <div className="flex min-w-0 flex-1 flex-col overflow-hidden">
        <TopBar />

        <main key={activeView} className="animate-fade-in min-h-0 flex-1 overflow-hidden">
          {activeView === 'overview' && <OverviewView />}
          {activeView === 'board' && <BoardView />}
          {activeView === 'list' && <ListView />}
          {activeView === 'calendar' && <CalendarView />}
          {activeView === 'inbox' && <InboxView />}
          {activeView === 'settings' && <SettingsView />}
        </main>
      </div>

      {/* Overlays & Modals */}
      <TaskDetailDrawer />
      <CreateTaskModal />
      <CreateProjectModal />
      <CommandPalette />
      <ShortcutsModal />
      <ToastContainer />
    </div>
  );
}

export function App() {
  return (
    <TaskFlowProvider>
      <AppShell />
    </TaskFlowProvider>
  );
}

export default App;

