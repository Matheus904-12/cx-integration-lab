import { useState } from 'react';
import { ThemeProvider } from '@zendeskgarden/react-theming';
import { ToastProvider } from '@zendeskgarden/react-notifications';
import Shell, { type View } from './components/Shell';
import Assistant from './components/Assistant';
import { answer, type Msg } from './components/faq';
import HomePage from './pages/HomePage';
import WorkspacePage from './pages/WorkspacePage';
import QueuePage from './pages/QueuePage';
import NewTicketPage from './pages/NewTicketPage';
import AboutPage from './pages/AboutPage';
import { useWorkspaceStore } from './store';
import { theme } from './theme';

export default function App() {
  const [view, setView] = useState<View>('home');
  const [assistantOpen, setAssistantOpen] = useState(false);
  const [msgs, setMsgs] = useState<Msg[]>([]);
  const [search, setSearch] = useState('');
  const [refreshKey, setRefreshKey] = useState(0);
  const [selectedId, setSelectedId] = useState<number | null>(null);
  const store = useWorkspaceStore();

  const ask = (q: string) => setMsgs(m => [...m, ...answer(q)]);
  const bump = () => setRefreshKey(k => k + 1);
  const open = (id: number) => { setSelectedId(id); setView('workspace'); };

  return (
    <ThemeProvider theme={theme}>
      <ToastProvider zIndex={1000} placementProps={{ 'top-end': { style: { top: 72 } } }}>
        <Shell
          view={view}
          onView={setView}
          assistantOpen={assistantOpen}
          onToggleAssistant={() => setAssistantOpen(o => !o)}
          onSearch={q => { setSearch(q); if (q) setView('queue'); }}
          assistant={<Assistant onClose={() => setAssistantOpen(false)} msgs={msgs} onAsk={ask} />}
        >
          {view === 'home' && <HomePage onView={setView} onOpen={open} refreshKey={refreshKey} />}
          {view === 'workspace' && (
            <WorkspacePage store={store} selectedId={selectedId} onSelect={setSelectedId} refreshKey={refreshKey} onChanged={bump} onView={setView} />
          )}
          {view === 'queue' && <QueuePage refreshKey={refreshKey} goTo={setView} search={search} onSearch={setSearch} onOpen={open} />}
          {view === 'new' && <NewTicketPage onView={setView} onCreated={bump} />}
          {view === 'about' && <AboutPage />}
        </Shell>
      </ToastProvider>
    </ThemeProvider>
  );
}
