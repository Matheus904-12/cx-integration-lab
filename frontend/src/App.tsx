import { useState } from 'react';
import { ThemeProvider, DEFAULT_THEME } from '@zendeskgarden/react-theming';
import { ToastProvider } from '@zendeskgarden/react-notifications';
import Shell, { type View } from './components/Shell';
import Assistant from './components/Assistant';
import { answer, type Msg } from './components/faq';
import HomePage from './pages/HomePage';
import QueuePage from './pages/QueuePage';
import NewTicketPage from './pages/NewTicketPage';
import AboutPage from './pages/AboutPage';

export default function App() {
  const [view, setView] = useState<View>('home');
  const [assistantOpen, setAssistantOpen] = useState(true);
  const [msgs, setMsgs] = useState<Msg[]>([]);
  const [search, setSearch] = useState('');
  const [refreshKey, setRefreshKey] = useState(0);

  const ask = (q: string) => {
    setAssistantOpen(true);
    setMsgs(m => [...m, ...answer(q)]);
  };

  return (
    <ThemeProvider theme={DEFAULT_THEME}>
      <ToastProvider placementProps={{ 'top-end': { style: { top: 64 } } }}>
        <Shell
          view={view}
          onView={setView}
          assistantOpen={assistantOpen}
          onToggleAssistant={() => setAssistantOpen(o => !o)}
          onSearch={setSearch}
          assistant={<Assistant onClose={() => setAssistantOpen(false)} msgs={msgs} onAsk={ask} />}
        >
          {view === 'home' && <HomePage onView={setView} onAsk={ask} />}
          {view === 'queue' && <QueuePage refreshKey={refreshKey} goTo={setView} search={search} onSearch={setSearch} />}
          {view === 'new' && <NewTicketPage onView={setView} onCreated={() => setRefreshKey(k => k + 1)} />}
          {view === 'about' && <AboutPage />}
        </Shell>
      </ToastProvider>
    </ThemeProvider>
  );
}
