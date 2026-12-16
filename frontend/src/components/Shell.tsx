import { useState, type ReactNode } from 'react';
import styled from 'styled-components';
import { Avatar } from '@zendeskgarden/react-avatars';
import { Menu, Item } from '@zendeskgarden/react-dropdowns';
import { Input } from '@zendeskgarden/react-forms';
import { Tooltip } from '@zendeskgarden/react-tooltips';
import { BookNavIcon, ChevronIcon, HomeIcon, LogoIcon, NewNavIcon, QueueNavIcon, SearchIcon, SparkleIcon } from './icons';

export type View = 'home' | 'queue' | 'new' | 'about';

const NAV: { view: View; label: string; icon: ReactNode }[] = [
  { view: 'home', label: 'Início', icon: <HomeIcon /> },
  { view: 'queue', label: 'Fila de atendimento', icon: <QueueNavIcon /> },
  { view: 'new', label: 'Novo chamado (simular webhook)', icon: <NewNavIcon /> },
  { view: 'about', label: 'Sobre o projeto', icon: <BookNavIcon /> }
];

const Root = styled.div`
  height: 100vh;
  display: flex;
  flex-direction: column;
  background: #f8f9f9;
  color: #2f3941;
`;
const TopBar = styled.header`
  height: 48px;
  flex: none;
  display: flex;
  align-items: center;
  gap: 16px;
  padding: 0 16px 0 12px;
`;
const Brand = styled.div`
  display: flex;
  align-items: center;
  gap: 10px;
  color: #03363d;
`;
const Divider = styled.span`
  width: 1px;
  height: 24px;
  background: #d8dcde;
`;
const Grow = styled.div`
  flex: 1;
`;
const MenuButton = styled.button`
  display: inline-flex;
  align-items: center;
  gap: 8px;
  background: none;
  border: 0;
  padding: 6px 8px;
  border-radius: 4px;
  font: inherit;
  font-weight: 600;
  color: inherit;
  cursor: pointer;
  &:hover { background: #e9ebed; }
  &:focus-visible { outline: 2px solid #1f73b7; }
`;
const SearchBox = styled.div`
  width: 320px;
  position: relative;
  @media (max-width: 900px) { display: none; }
  svg { position: absolute; left: 10px; top: 50%; transform: translateY(-50%); color: #68737d; pointer-events: none; }
  input { padding-left: 32px; background: #fff; }
`;
const AssistantButton = styled.button<{ $on: boolean }>`
  width: 32px;
  height: 32px;
  border: 0;
  border-radius: 6px;
  display: grid;
  place-items: center;
  color: #fff;
  cursor: pointer;
  background: linear-gradient(135deg, #7b4fc0, #5a36a0);
  box-shadow: ${p => (p.$on ? '0 0 0 3px #d8c9f3' : 'none')};
  &:focus-visible { outline: 2px solid #1f73b7; outline-offset: 2px; }
`;
const Frame = styled.div`
  flex: 1;
  min-height: 0;
  display: flex;
  gap: 8px;
  padding-right: 8px;
  padding-bottom: 8px;
`;
const Rail = styled.nav`
  width: 56px;
  flex: none;
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 8px;
  padding-top: 10px;
`;
const RailItem = styled.button<{ $current: boolean }>`
  width: 32px;
  height: 32px;
  display: grid;
  place-items: center;
  border: 0;
  border-radius: 8px;
  cursor: pointer;
  background: ${p => (p.$current ? '#2f3941' : 'transparent')};
  color: ${p => (p.$current ? '#fff' : '#49545c')};
  &:hover { background: ${p => (p.$current ? '#2f3941' : '#e9ebed')}; }
  &:focus-visible { outline: 2px solid #1f73b7; outline-offset: 2px; }
`;
const Panel = styled.main`
  flex: 1;
  min-width: 0;
  background: #fff;
  border-radius: 16px;
  overflow-y: auto;
  padding: 32px 40px 48px;
`;
const Side = styled.aside`
  width: 380px;
  flex: none;
  min-height: 0;
  background: #fff;
  border-radius: 16px;
  overflow: hidden;
  @media (max-width: 1100px) { display: none; }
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

export default function Shell({ view, onView, assistantOpen, onToggleAssistant, assistant, onSearch, children }: Props) {
  const [query, setQuery] = useState('');

  return (
    <Root>
      <TopBar>
        <Brand>
          <LogoIcon />
          <Menu
            button={props => (
              <MenuButton {...props}>
                Central de integração <ChevronIcon />
              </MenuButton>
            )}
            onChange={c => {
              const v = (c as { value?: string }).value as View | undefined;
              if (v) onView(v);
            }}
          >
            {NAV.map(n => <Item key={n.view} value={n.view}>{n.label}</Item>)}
          </Menu>
        </Brand>
        <Divider />
        <strong>integration-lab</strong>
        <Grow />
        <SearchBox>
          <SearchIcon />
          <Input
            aria-label="Pesquisar chamados"
            placeholder="Pesquisar chamados"
            value={query}
            onChange={e => setQuery(e.target.value)}
            onKeyDown={e => {
              if (e.key === 'Enter') {
                onSearch(query);
                onView('queue');
              }
            }}
          />
        </SearchBox>
        <Tooltip content={assistantOpen ? 'Fechar guia do projeto' : 'Abrir guia do projeto'}>
          <AssistantButton $on={assistantOpen} onClick={onToggleAssistant} aria-label="Guia do projeto" aria-pressed={assistantOpen}>
            <SparkleIcon />
          </AssistantButton>
        </Tooltip>
        <Avatar size="small" backgroundColor="#68737d" foregroundColor="#fff" surfaceColor="#f8f9f9" aria-label="Usuário">
          <Avatar.Text>ML</Avatar.Text>
        </Avatar>
      </TopBar>

      <Frame>
        <Rail aria-label="Navegação principal">
          {NAV.map(n => (
            <Tooltip key={n.view} content={n.label} placement="end">
              <RailItem $current={view === n.view} onClick={() => onView(n.view)} aria-label={n.label} aria-current={view === n.view ? 'page' : undefined}>
                {n.icon}
              </RailItem>
            </Tooltip>
          ))}
        </Rail>
        <Panel>{children}</Panel>
        {assistantOpen && <Side aria-label="Guia do projeto">{assistant}</Side>}
      </Frame>
    </Root>
  );
}
