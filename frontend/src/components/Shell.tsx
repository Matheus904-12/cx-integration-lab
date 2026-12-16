import { useEffect, useRef, useState, type ReactNode } from 'react';
import styled from 'styled-components';
import { Avatar } from '@zendeskgarden/react-avatars';
import { IconButton } from '@zendeskgarden/react-buttons';
import { Menu, Item } from '@zendeskgarden/react-dropdowns';
import { MediaInput } from '@zendeskgarden/react-forms';
import { Modal } from '@zendeskgarden/react-modals';
import { Tooltip } from '@zendeskgarden/react-tooltips';
import { Kbd, MD, SM } from '@zendeskgarden/react-typography';
import { Icons } from '../icons';

export type View = 'home' | 'workspace' | 'queue' | 'new' | 'about';

const NAV: { view: View; label: string; icon: ReactNode; active: ReactNode }[] = [
  { view: 'home', label: 'Início', icon: <Icons.HomeStroke />, active: <Icons.HomeFill /> },
  { view: 'workspace', label: 'Espaço de trabalho', icon: <Icons.ChatStroke />, active: <Icons.ChatFill /> },
  { view: 'queue', label: 'Fila de atendimento', icon: <Icons.InboxStroke />, active: <Icons.InboxFill /> },
  { view: 'new', label: 'Novo chamado', icon: <Icons.PlusCircle />, active: <Icons.PlusCircleFill /> },
  { view: 'about', label: 'Sobre o projeto', icon: <Icons.BookStroke />, active: <Icons.BookOpen /> }
];

const Root = styled.div`
  height: 100vh;
  display: flex;
  flex-direction: column;
  background: var(--paper);
`;
const TopBar = styled.header`
  height: 60px;
  flex: none;
  display: flex;
  align-items: center;
  gap: 16px;
  padding: 0 20px 0 16px;
`;
const Brand = styled.button`
  display: inline-flex;
  align-items: center;
  gap: 11px;
  background: none;
  border: 0;
  padding: 4px 8px 4px 4px;
  border-radius: 12px;
  cursor: pointer;
  color: var(--navy);
  font: 600 1.15rem/1 var(--font);
  letter-spacing: -.03em;
  &:hover { background: var(--sand); }
`;
const Mark = styled.span`
  width: 34px;
  height: 34px;
  border-radius: 11px;
  display: grid;
  place-items: center;
  background: var(--navy);
  color: var(--lime);
  box-shadow: 0 10px 20px -12px rgb(14 21 47 / .8);
  svg { width: 18px; height: 18px; }
`;
const Account = styled.span`
  display: inline-flex;
  align-items: center;
  gap: 8px;
  padding: 6px 12px;
  border-radius: 999px;
  border: 1px solid rgb(201 242 77 / .8);
  background: rgb(201 242 77 / .22);
  color: var(--navy);
  font: 700 11px var(--font);
  letter-spacing: .12em;
  text-transform: uppercase;
  i { width: 8px; height: 8px; border-radius: 50%; background: #7bb31a; display: block; }
  @media (max-width: 760px) { display: none; }
`;
const Grow = styled.div` flex: 1; `;
const SearchBox = styled.div`
  width: 340px;
  @media (max-width: 900px) { display: none; }
`;
const AssistantButton = styled.button<{ $on: boolean }>`
  width: 36px;
  height: 36px;
  border: 0;
  border-radius: 12px;
  display: grid;
  place-items: center;
  color: var(--lime);
  cursor: pointer;
  background: var(--navy);
  box-shadow: ${p => (p.$on ? '0 0 0 3px rgb(59 77 255 / .35)' : '0 10px 20px -12px rgb(14 21 47 / .8)')};
  svg { width: 18px; height: 18px; }
`;
const Frame = styled.div`
  flex: 1;
  min-height: 0;
  display: flex;
  gap: 12px;
  padding: 0 12px 12px 0;
`;
const Rail = styled.nav`
  width: 64px;
  flex: none;
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 6px;
  padding-top: 6px;
`;
const RailItem = styled.button<{ $current: boolean }>`
  position: relative;
  width: 42px;
  height: 42px;
  display: grid;
  place-items: center;
  border: 0;
  border-radius: 14px;
  cursor: pointer;
  background: ${p => (p.$current ? 'var(--navy)' : 'transparent')};
  color: ${p => (p.$current ? '#fff' : 'var(--muted)')};
  transition: background .15s ease, color .15s ease;
  svg { width: 20px; height: 20px; }
  &:hover { background: ${p => (p.$current ? 'var(--navy)' : 'var(--sand)')}; color: ${p => (p.$current ? '#fff' : 'var(--navy)')}; }
  ${p => p.$current && `&::after { content: ""; position: absolute; right: -9px; top: 17px; width: 6px; height: 6px; border-radius: 50%; background: var(--lime); }`}
`;
const Panel = styled.main<{ $flush: boolean }>`
  flex: 1;
  min-width: 0;
  background: var(--surface);
  border: 1px solid var(--line);
  border-radius: var(--radius);
  box-shadow: var(--shadow);
  overflow-y: ${p => (p.$flush ? 'hidden' : 'auto')};
  padding: ${p => (p.$flush ? '0' : '36px 44px 56px')};
`;
const Side = styled.aside`
  width: 380px;
  flex: none;
  min-height: 0;
  background: var(--surface);
  border: 1px solid var(--line);
  border-radius: var(--radius);
  box-shadow: var(--shadow);
  overflow: hidden;
  @media (max-width: 1100px) { display: none; }
`;
const Row = styled.div`
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 24px;
  padding: 10px 0;
  border-bottom: 1px solid var(--line);
  &:last-child { border-bottom: 0; }
`;

interface Props {
  view: View;
  onView: (v: View) => void;
  assistantOpen: boolean;
  onToggleAssistant: () => void;
  assistant: ReactNode;
  onSearch: (q: string) => void;
  children: ReactNode;
}

const SHORTCUTS: [string, string][] = [
  ['/', 'Buscar chamados'],
  ['g depois h', 'Ir para o Início'],
  ['g depois w', 'Ir para o Espaço de trabalho'],
  ['g depois f', 'Ir para a Fila'],
  ['?', 'Mostrar esta ajuda']
];

export default function Shell({ view, onView, assistantOpen, onToggleAssistant, assistant, onSearch, children }: Props) {
  const [query, setQuery] = useState('');
  const [help, setHelp] = useState(false);
  const search = useRef<HTMLInputElement>(null);
  const goKey = useRef(false);

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      const el = e.target as HTMLElement;
      if (el.closest('input, textarea, select, [contenteditable="true"]') || e.metaKey || e.ctrlKey) return;
      if (e.key === '/') { e.preventDefault(); search.current?.focus(); return; }
      if (e.key === '?') { setHelp(true); return; }
      if (goKey.current) {
        goKey.current = false;
        const map: Record<string, View> = { h: 'home', w: 'workspace', f: 'queue', n: 'new' };
        const v = map[e.key];
        if (v) onView(v);
        return;
      }
      if (e.key === 'g') {
        goKey.current = true;
        setTimeout(() => { goKey.current = false; }, 1200);
      }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [onView]);

  return (
    <Root>
      <TopBar>
        <Brand onClick={() => onView('home')} aria-label="Ir para o início">
          <Mark><Icons.ZendeskFill /></Mark>
          Integration Hub
        </Brand>
        <Account><i />Ambiente de demonstração</Account>
        <Grow />
        <SearchBox>
          <MediaInput
            ref={search}
            aria-label="Pesquisar chamados"
            placeholder="Pesquisar chamados"
            start={<Icons.Search />}
            end={<Kbd>/</Kbd>}
            value={query}
            onChange={e => setQuery(e.target.value)}
            onKeyDown={e => {
              if (e.key === 'Enter') { onSearch(query); onView('queue'); }
            }}
          />
        </SearchBox>
        <Tooltip content="Atalhos do teclado">
          <IconButton aria-label="Atalhos do teclado" isBasic onClick={() => setHelp(true)}>
            <Icons.Info />
          </IconButton>
        </Tooltip>
        <Tooltip content={assistantOpen ? 'Fechar guia do projeto' : 'Abrir guia do projeto'}>
          <AssistantButton $on={assistantOpen} onClick={onToggleAssistant} aria-label="Guia do projeto" aria-pressed={assistantOpen}>
            <Icons.SparkleFill />
          </AssistantButton>
        </Tooltip>
        <Menu
          button={props => (
            <button {...props} aria-label="Conta" style={{ border: 0, background: 'none', cursor: 'pointer', padding: 0, borderRadius: 999 }}>
              <Avatar size="small" backgroundColor="#1b2552" foregroundColor="#fff" surfaceColor="#f5f7fd">
                <Avatar.Text>ML</Avatar.Text>
              </Avatar>
            </button>
          )}
          onChange={c => {
            const v = (c as { value?: string }).value;
            if (v === 'about') onView('about');
            if (v === 'help') setHelp(true);
          }}
        >
          <Item value="about">Sobre o projeto</Item>
          <Item value="help">Atalhos do teclado</Item>
        </Menu>
      </TopBar>

      <Frame>
        <Rail aria-label="Navegação principal">
          {NAV.map(n => (
            <Tooltip key={n.view} content={n.label} placement="end">
              <RailItem $current={view === n.view} onClick={() => onView(n.view)} aria-label={n.label} aria-current={view === n.view ? 'page' : undefined}>
                {view === n.view ? n.active : n.icon}
              </RailItem>
            </Tooltip>
          ))}
        </Rail>
        <Panel $flush={view === 'workspace'}>{children}</Panel>
        {assistantOpen && <Side aria-label="Guia do projeto">{assistant}</Side>}
      </Frame>

      {help && (
        <Modal onClose={() => setHelp(false)}>
          <Modal.Header>Atalhos do teclado</Modal.Header>
          <Modal.Body>
            <SM style={{ marginBottom: 8, color: '#50597a' }}>Funcionam quando nenhum campo de texto está em foco.</SM>
            {SHORTCUTS.map(([k, d]) => (
              <Row key={k}>
                <MD>{d}</MD>
                <span>{k.split(' ').map((p, i) => (p === 'depois' ? <span key={i}> depois </span> : <Kbd key={i}>{p}</Kbd>))}</span>
              </Row>
            ))}
          </Modal.Body>
          <Modal.Close aria-label="Fechar" />
        </Modal>
      )}
    </Root>
  );
}
