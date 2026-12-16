import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import styled from 'styled-components';
import { Accordion } from '@zendeskgarden/react-accordions';
import { Avatar } from '@zendeskgarden/react-avatars';
import { Button, IconButton, SplitButton } from '@zendeskgarden/react-buttons';
import { Combobox, Field, Label, Option, Menu, Item } from '@zendeskgarden/react-dropdowns';
import { File, FileList, FileUpload, MediaInput, Textarea } from '@zendeskgarden/react-forms';
import { Dots, Skeleton } from '@zendeskgarden/react-loaders';
import { Notification, Title as NTitle, useToast } from '@zendeskgarden/react-notifications';
import { Tab, TabList, Tabs } from '@zendeskgarden/react-tabs';
import { Tag } from '@zendeskgarden/react-tags';
import { Timeline } from '@zendeskgarden/react-accordions';
import { Tooltip } from '@zendeskgarden/react-tooltips';
import { Code, Ellipsis, LG, MD, OrderedList, SM, Span } from '@zendeskgarden/react-typography';
import { ApiError, listTickets, seedDemo, updateStatus } from '../api';
import { DEMO_TICKETS, detectIntent, SUGGESTED_TAGS } from '../bot';
import type { WorkspaceStore } from '../store';
import {
  ASSIGNEES, PRIORITIES, SOURCE_HUE, STATUSES, initialsOf, priorityInfo, statusInfo, subjectOf, timeAgo,
  type Message, type Priority, type Status, type Ticket
} from '../types';
import { Icons } from '../icons';

const ALL = 'all';

const Grid3 = styled.div`
  display: grid;
  grid-template-columns: 330px minmax(0, 1fr) 340px;
  height: 100%;
  min-height: 0;
  @media (max-width: 1350px) { grid-template-columns: 300px minmax(0, 1fr); > aside:last-child { display: none; } }
`;
const ListCol = styled.aside`
  border-right: 1px solid var(--line);
  display: flex; flex-direction: column; min-height: 0; background: #fbfcff;
`;
const ListHead = styled.div` padding: 22px 18px 12px; display: grid; gap: 12px; `;
const Scroll = styled.div` flex: 1; overflow-y: auto; min-height: 0; `;
const Item_ = styled.button<{ $on: boolean }>`
  all: unset; box-sizing: border-box; cursor: pointer; display: grid; grid-template-columns: 36px 1fr; gap: 12px;
  width: 100%; padding: 14px 18px; border-bottom: 1px solid var(--line);
  background: ${p => (p.$on ? 'var(--surface)' : 'transparent')};
  box-shadow: ${p => (p.$on ? 'inset 3px 0 0 var(--indigo)' : 'none')};
  &:hover { background: var(--surface); }
  &:focus-visible { outline: 3px solid var(--indigo); outline-offset: -3px; }
`;
const Center = styled.section` display: flex; flex-direction: column; min-width: 0; min-height: 0; background: var(--surface); `;
const CHead = styled.div` padding: 20px 28px 16px; border-bottom: 1px solid var(--line); `;
const Title = styled.h2`
  font: 500 1.55rem/1.15 var(--font); letter-spacing: -.035em; color: var(--navy); margin: 8px 0 10px;
  white-space: nowrap; overflow: hidden; text-overflow: ellipsis;
`;
const Convo = styled.div` flex: 1; overflow-y: auto; padding: 24px 28px; display: flex; flex-direction: column; gap: 18px; min-height: 0; background: linear-gradient(180deg, #fff, #f9faff); `;
const Bubble = styled.div<{ $kind: Message['from'] }>`
  max-width: min(560px, 82%);
  padding: 13px 16px; border-radius: 18px; line-height: 22px; white-space: pre-wrap;
  background: ${p => ({ customer: '#fff', agent: 'var(--indigo)', bot: 'var(--navy)', note: '#fff8d9', system: 'transparent' }[p.$kind])};
  color: ${p => (p.$kind === 'agent' || p.$kind === 'bot' ? '#fff' : 'var(--text)')};
  border: 1px solid ${p => (p.$kind === 'customer' ? 'var(--line)' : p.$kind === 'note' ? '#f1dd8a' : 'transparent')};
  border-bottom-left-radius: ${p => (p.$kind === 'customer' || p.$kind === 'bot' ? '6px' : '18px')};
  border-bottom-right-radius: ${p => (p.$kind === 'agent' ? '6px' : '18px')};
  box-shadow: ${p => (p.$kind === 'customer' ? '0 8px 20px -16px rgb(14 21 47 / .5)' : 'none')};
  .eyebrow { display: flex; }
`;
const MsgRow = styled.div<{ $right: boolean }>`
  display: flex; gap: 10px; align-items: flex-end; justify-content: ${p => (p.$right ? 'flex-end' : 'flex-start')};
  .meta { font-size: 11px; color: var(--muted); margin-top: 4px; text-align: ${p => (p.$right ? 'right' : 'left')}; }
`;
const SystemPill = styled.div`
  align-self: center; padding: 5px 14px; border-radius: 999px; background: var(--sand); color: var(--navy-2);
  font: 700 10.5px var(--font); letter-spacing: .12em; text-transform: uppercase;
`;
const Composer = styled.div` border-top: 1px solid var(--line); padding: 12px 28px 18px; background: var(--surface); `;
const Right = styled.aside` border-left: 1px solid var(--line); overflow-y: auto; min-height: 0; background: #fbfcff; padding: 18px; display: grid; gap: 16px; align-content: start; grid-auto-rows: max-content; `;
const BotCard = styled.div`
  flex-shrink: 0; min-height: max-content; box-sizing: border-box;
  position: relative; overflow: hidden; background: var(--navy); color: #fff; border-radius: 20px; padding: 18px;
  &::before { content: ""; position: absolute; inset: 0; background-image: radial-gradient(rgb(138 153 255 / .28) 1px, transparent 1px); background-size: 16px 16px; opacity: .7; pointer-events: none; }
  > * { position: relative; }
`;
const Panel = styled.div` background: var(--surface); border: 1px solid var(--line); border-radius: 20px; padding: 6px 16px 10px; `;
const Quote = styled.blockquote`
  margin: 10px 0 12px; padding: 10px 12px; border-left: 3px solid var(--lime); background: rgb(255 255 255 / .08);
  border-radius: 0 10px 10px 0; color: #e8ecff; font-size: 13px; line-height: 20px;
`;
const Empty = styled.div` margin: auto; text-align: center; padding: 40px; max-width: 420px; `;

const hhmm = (iso: string) => new Date(iso.endsWith('Z') || iso.includes('+') ? iso : `${iso}Z`).toLocaleTimeString('pt-BR', { hour: '2-digit', minute: '2-digit' });

interface Props {
  store: WorkspaceStore;
  selectedId: number | null;
  onSelect: (id: number) => void;
  refreshKey: number;
  onChanged: () => void;
  onView: (v: 'new') => void;
}

export default function WorkspacePage({ store, selectedId, onSelect, refreshKey, onChanged, onView }: Props) {
  const { addToast } = useToast();
  const [tickets, setTickets] = useState<Ticket[] | null>(null);
  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState(ALL);
  const [typing, setTyping] = useState(false);
  const [mode, setMode] = useState<'public' | 'note'>('public');
  const [draft, setDraft] = useState('');
  const [sendAs, setSendAs] = useState<Status>('pending');
  const [files, setFiles] = useState<string[]>([]);
  const [seeding, setSeeding] = useState(false);
  const bottom = useRef<HTMLDivElement>(null);
  const fileInput = useRef<HTMLInputElement>(null);

  const load = useCallback(() => listTickets().then(setTickets).catch(() => setTickets([])), []);
  useEffect(() => { load(); }, [load, refreshKey]);

  const toast = useCallback((type: 'success' | 'error' | 'info', title: string, text: string) =>
    addToast(({ close }) => (
      <Notification type={type}>
        <NTitle>{title}</NTitle>{text}
        <Notification.Close aria-label="Fechar" onClick={close} />
      </Notification>
    )), [addToast]);

  const visible = useMemo(() => {
    const q = search.trim().toLowerCase();
    return (tickets ?? []).filter(t =>
      (statusFilter === ALL || t.status === statusFilter) &&
      (!q || [t.external_id, t.customer_name, t.description].some(v => v.toLowerCase().includes(q)))
    );
  }, [tickets, statusFilter, search]);

  const selected = useMemo(
    () => tickets?.find(t => t.id === selectedId) ?? tickets?.[0] ?? null,
    [tickets, selectedId]
  );

  const meta = selected ? store.meta(selected.id) : null;
  const thread = selected ? store.thread(selected) : [];
  const intent = useMemo(() => (selected ? detectIntent(selected.description) : null), [selected]);

  // O bot "analisa" o chamado ao abrir (simulação com atraso curto).
  const analyzed = meta?.analyzed;
  const selId = selected?.id;
  const { analyze } = store;
  useEffect(() => {
    if (!selected || analyzed) return;
    const target = selected;
    const t1 = setTimeout(() => setTyping(true), 0);
    const t2 = setTimeout(() => { setTyping(false); analyze(target); }, 1100);
    return () => { clearTimeout(t1); clearTimeout(t2); setTyping(false); };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [selId, analyzed]);

  useEffect(() => { bottom.current?.scrollIntoView({ block: 'end' }); }, [thread.length, typing, selId]);

  const setStatus = async (t: Ticket, status: Status, silent = false) => {
    try {
      const updated = await updateStatus(t.id, status);
      setTickets(ts => (ts ?? []).map(x => (x.id === updated.id ? updated : x)));
      onChanged();
      if (!silent) toast('success', 'Status atualizado', `${t.external_id} agora está ${statusInfo(status).label.toLowerCase()}.`);
    } catch (e) {
      toast('error', 'Não foi possível atualizar', e instanceof ApiError ? e.message : 'Erro inesperado');
    }
  };

  const send = async () => {
    if (!selected || !draft.trim()) return;
    store.push(selected, { from: mode === 'note' ? 'note' : 'agent', text: draft.trim() });
    setDraft('');
    setFiles([]);
    if (mode === 'public' && selected.status !== sendAs) await setStatus(selected, sendAs, true);
    toast('success', mode === 'note' ? 'Nota interna salva' : 'Resposta enviada', 'A conversa desta demonstração fica só neste navegador.');
  };

  const applyMacro = async () => {
    if (!selected || !intent) return;
    const { intent: it } = intent;
    store.patchMeta(selected.id, { priority: it.priority, tags: Array.from(new Set([...(meta?.tags ?? []), ...it.tags])), assignee: 'Você' });
    store.push(selected, { from: 'system', text: `Macro aplicada: ${it.macro}` });
    if (selected.status !== it.status) await setStatus(selected, it.status, true);
    toast('success', 'Macro aplicada', `Prioridade ${priorityInfo(it.priority).label.toLowerCase()}, tags e status atualizados.`);
  };

  const seed = async () => { setSeeding(true); await seedDemo(DEMO_TICKETS); setSeeding(false); load(); onChanged(); };

  if (tickets === null) {
    return <Grid3><ListCol><ListHead><Skeleton height="28px" /><Skeleton height="40px" /></ListHead></ListCol><Center><Convo><Skeleton height="60px" width="60%" /><Skeleton height="60px" width="50%" /></Convo></Center></Grid3>;
  }

  if (tickets.length === 0 || !selected || !meta || !intent) {
    return (
      <Center style={{ height: '100%' }}>
        <Empty>
          <Avatar size="large" backgroundColor="#0e152f" foregroundColor="#c9f24d" surfaceColor="#fff" style={{ margin: '0 auto 18px' }}><Icons.HeadsetSparkle /></Avatar>
          <h2 className="display" style={{ fontSize: 30, marginBottom: 10 }}>Sua fila está vazia</h2>
          <MD style={{ color: '#50597a', marginBottom: 22 }}>Crie chamados de exemplo para ver a conversa, o painel do cliente e o bot sugerindo respostas.</MD>
          <div style={{ display: 'flex', gap: 10, justifyContent: 'center' }}>
            <Button isPrimary onClick={seed} disabled={seeding} style={{ borderRadius: 12 }}>{seeding ? 'Criando…' : 'Criar chamados de exemplo'}</Button>
            <Button onClick={() => onView('new')} style={{ borderRadius: 12 }}>Simular um webhook</Button>
          </div>
        </Empty>
      </Center>
    );
  }

  const info = statusInfo(selected.status);
  const prio = priorityInfo(meta.priority);

  return (
    <Grid3>
      {/* Lista */}
      <ListCol aria-label="Lista de tickets">
        <ListHead>
          <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
            <span className="display" style={{ fontSize: 26 }}>Tickets</span>
            <Tag hue="blue" isPill><span>{visible.length}</span></Tag>
          </div>
          <MediaInput aria-label="Buscar tickets" placeholder="Buscar" start={<Icons.Search />} value={search} onChange={e => setSearch(e.target.value)} />
          <Field>
            <Label hidden>Status</Label>
            <Combobox isCompact isEditable={false} selectionValue={statusFilter}
              renderValue={() => (statusFilter === ALL ? 'Todos os status' : statusInfo(statusFilter).label)}
              onChange={({ selectionValue }) => typeof selectionValue === 'string' && setStatusFilter(selectionValue)}>
              <Option value={ALL} label="Todos os status" />
              {STATUSES.map(s => <Option key={s.value} value={s.value} label={s.label} />)}
            </Combobox>
          </Field>
        </ListHead>
        <Scroll>
          {visible.length === 0 && <SM style={{ padding: 24, color: '#50597a' }}>Nenhum ticket com esses filtros.</SM>}
          {visible.map(t => {
            const si = statusInfo(t.status);
            return (
              <Item_ key={t.id} $on={t.id === selected.id} onClick={() => onSelect(t.id)} aria-current={t.id === selected.id}>
                <Avatar size="small" backgroundColor="#1b2552" foregroundColor="#fff" surfaceColor="#fbfcff" status={t.status === 'new' ? 'available' : undefined}>
                  <Avatar.Text>{initialsOf(t.customer_name)}</Avatar.Text>
                </Avatar>
                <div style={{ minWidth: 0 }}>
                  <div style={{ display: 'flex', justifyContent: 'space-between', gap: 8 }}>
                    <MD isBold style={{ color: '#0e152f' }}><Ellipsis>{t.customer_name}</Ellipsis></MD>
                    <SM style={{ color: '#50597a', whiteSpace: 'nowrap' }}>{timeAgo(t.created_at)}</SM>
                  </div>
                  <SM style={{ color: '#1a2036' }}><Ellipsis>{subjectOf(t.description)}</Ellipsis></SM>
                  <div style={{ display: 'flex', gap: 6, marginTop: 8 }}>
                    <Tag size="small" hue={SOURCE_HUE[t.source] ?? 'grey'}><span>{t.source}</span></Tag>
                    <Tag size="small" hue={si.hue}><span>{si.label}</span></Tag>
                  </div>
                </div>
              </Item_>
            );
          })}
        </Scroll>
      </ListCol>

      {/* Conversa */}
      <Center>
        <CHead>
          <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
            <span className="eyebrow">Ticket</span>
            <Code size="small">{selected.external_id}</Code>
            <Tooltip content="Copiar ID do pedido">
              <IconButton size="small" isBasic aria-label="Copiar ID do pedido" onClick={() => { navigator.clipboard?.writeText(selected.external_id); toast('info', 'Copiado', selected.external_id); }}>
                <Icons.Copy />
              </IconButton>
            </Tooltip>
            <span style={{ flex: 1 }} />
            <Menu
              button={props => <IconButton {...props} isBasic aria-label="Mais ações"><Icons.Overflow /></IconButton>}
              placement="bottom-end"
              onChange={c => { const v = (c as { value?: string }).value; if (v) setStatus(selected, v as Status); }}
            >
              {STATUSES.filter(s => s.value !== selected.status).map(s => <Item key={s.value} value={s.value}>Marcar como {s.label.toLowerCase()}</Item>)}
            </Menu>
          </div>
          <Title>{subjectOf(selected.description)}</Title>
          <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap' }}>
            <Tag hue={info.hue}><Tag.Avatar><Icons.CircleSm /></Tag.Avatar><span>{info.label}</span></Tag>
            <Tag hue={prio.hue}><Tag.Avatar><Icons.Flag /></Tag.Avatar><span>Prioridade {prio.label.toLowerCase()}</span></Tag>
            <Tag hue={SOURCE_HUE[selected.source] ?? 'grey'}><Tag.Avatar><Icons.Globe /></Tag.Avatar><span>{selected.source}</span></Tag>
          </div>
        </CHead>

        <Convo aria-live="polite">
          {thread.map(m => {
            if (m.from === 'system') return <SystemPill key={m.id}>{m.text}</SystemPill>;
            const right = m.from === 'agent' || m.from === 'note';
            return (
              <MsgRow key={m.id} $right={right}>
                {!right && (
                  m.from === 'bot'
                    ? <Avatar size="small" backgroundColor="#0e152f" foregroundColor="#c9f24d" surfaceColor="#fff"><Icons.BotFill /></Avatar>
                    : <Avatar size="small" backgroundColor="#1b2552" foregroundColor="#fff" surfaceColor="#fff"><Avatar.Text>{initialsOf(selected.customer_name)}</Avatar.Text></Avatar>
                )}
                <div>
                  <Bubble $kind={m.from}>
                    {m.from === 'note' && <div className="eyebrow" style={{ marginBottom: 6 }}>Nota interna</div>}
                    {m.from === 'bot' && <div className="eyebrow" style={{ marginBottom: 6, color: '#c9f24d' }}>Bot de triagem</div>}
                    {m.text}
                  </Bubble>
                  <div className="meta">{m.from === 'customer' ? selected.customer_name : m.from === 'agent' ? 'Você' : m.from === 'note' ? 'Você, visível só para a equipe' : 'Bot'} · {hhmm(m.at)}</div>
                </div>
              </MsgRow>
            );
          })}
          {typing && (
            <MsgRow $right={false}>
              <Avatar size="small" backgroundColor="#0e152f" foregroundColor="#c9f24d" surfaceColor="#fff"><Icons.BotFill /></Avatar>
              <Bubble $kind="bot" aria-label="O bot está analisando"><Dots color="#c9f24d" size="24px" /></Bubble>
            </MsgRow>
          )}
          <div ref={bottom} />
        </Convo>

        <Composer>
          <Tabs selectedItem={mode} onChange={v => setMode(v as 'public' | 'note')}>
            <TabList>
              <Tab item="public"><Span style={{ display: 'inline-flex', gap: 6, alignItems: 'center' }}><Icons.Email />Resposta pública</Span></Tab>
              <Tab item="note"><Span style={{ display: 'inline-flex', gap: 6, alignItems: 'center' }}><Icons.NotesFill />Nota interna</Span></Tab>
            </TabList>
          </Tabs>
          <Textarea
            isResizable minRows={3} maxRows={8} value={draft} onChange={e => setDraft(e.target.value)}
            aria-label={mode === 'note' ? 'Nota interna' : 'Resposta ao cliente'}
            placeholder={mode === 'note' ? 'Escreva uma nota visível só para a equipe…' : `Responder a ${selected.customer_name.split(' ')[0]}…`}
            style={{ marginTop: 12, background: mode === 'note' ? '#fff8d9' : undefined }}
            onKeyDown={e => { if ((e.metaKey || e.ctrlKey) && e.key === 'Enter') send(); }}
          />
          {files.length > 0 && (
            <FileList style={{ marginTop: 8 }}>
              {files.map(f => (
                <FileList.Item key={f}>
                  <File type="generic">
                    {f}
                    <File.Close aria-label={`Remover ${f}`} onClick={() => setFiles(fs => fs.filter(x => x !== f))} />
                  </File>
                </FileList.Item>
              ))}
            </FileList>
          )}
          <div style={{ display: 'flex', alignItems: 'center', gap: 6, marginTop: 10 }}>
            <FileUpload style={{ display: 'none' }}><input ref={fileInput} type="file" multiple aria-hidden onChange={e => setFiles(Array.from(e.target.files ?? []).map(f => f.name))} /></FileUpload>
            <Tooltip content="Anexar arquivo (demonstração)">
              <IconButton aria-label="Anexar arquivo" isBasic onClick={() => fileInput.current?.click()}><Icons.Paperclip /></IconButton>
            </Tooltip>
            <Tooltip content="Inserir resposta sugerida pelo bot">
              <IconButton aria-label="Inserir resposta sugerida" isBasic onClick={() => { setMode('public'); setDraft(intent.intent.reply(selected.customer_name)); }}><Icons.SparkleFill /></IconButton>
            </Tooltip>
            <SM style={{ color: '#50597a', marginLeft: 6 }}>⌘/Ctrl + Enter para enviar</SM>
            <span style={{ flex: 1 }} />
            {mode === 'public' ? (
              <SplitButton>
                <Button isPrimary onClick={send} disabled={!draft.trim()} style={{ borderRadius: '12px 0 0 12px' }}>Enviar como {statusInfo(sendAs).label}</Button>
                <Menu
                  button={props => <IconButton {...props} isPrimary aria-label="Escolher status do envio" style={{ borderRadius: '0 12px 12px 0' }}><Icons.ChevronDown /></IconButton>}
                  placement="top-end"
                  onChange={c => { const v = (c as { value?: string }).value; if (v) setSendAs(v as Status); }}
                >
                  {STATUSES.map(s => <Item key={s.value} value={s.value}>Enviar como {s.label}</Item>)}
                </Menu>
              </SplitButton>
            ) : (
              <Button isPrimary onClick={send} disabled={!draft.trim()} style={{ borderRadius: 12 }}>Salvar nota</Button>
            )}
          </div>
        </Composer>
      </Center>

      {/* Painel do cliente */}
      <Right aria-label="Detalhes do ticket">
        <BotCard>
          <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
            <Avatar size="small" backgroundColor="#c9f24d" foregroundColor="#0e152f" surfaceColor="#0e152f"><Icons.BotFill /></Avatar>
            <div>
              <div className="eyebrow" style={{ color: '#c9f24d' }}>Bot de triagem</div>
              <SM style={{ color: '#c4cbe6' }}>Demonstração com regras simples, sem IA</SM>
            </div>
          </div>
          <LG isBold style={{ color: '#fff', margin: '14px 0 4px', letterSpacing: '-.02em' }}>{intent.intent.label}</LG>
          {intent.matched.length > 0 && (
            <div style={{ display: 'flex', gap: 6, flexWrap: 'wrap', marginBottom: 6 }}>
              {intent.matched.map(k => <Tag key={k} size="small" hue="#c9f24d"><span>{k}</span></Tag>)}
            </div>
          )}
          <Quote>{intent.intent.reply(selected.customer_name)}</Quote>
          <SM style={{ color: '#c4cbe6', marginBottom: 6 }}>Próximos passos sugeridos</SM>
          <OrderedList size="small" style={{ color: '#fff', margin: 0, paddingLeft: 22 }}>
            {intent.intent.steps.map(s => <OrderedList.Item key={s}>{s}</OrderedList.Item>)}
          </OrderedList>
          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 8, marginTop: 14 }}>
            <Button size="small" onClick={() => { setMode('public'); setDraft(intent.intent.reply(selected.customer_name)); }} style={{ background: '#c9f24d', borderColor: '#c9f24d', color: '#0e152f', fontWeight: 600, borderRadius: 10, whiteSpace: 'nowrap' }}>Usar resposta</Button>
            <Button size="small" onClick={applyMacro} style={{ background: 'transparent', borderColor: 'rgb(255 255 255 / .5)', color: '#fff', borderRadius: 10, whiteSpace: 'nowrap' }}>Aplicar macro</Button>
          </div>
          <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginTop: 12, paddingTop: 10, borderTop: '1px solid rgb(255 255 255 / .14)' }}>
            <SM style={{ color: '#c4cbe6' }}>Esta sugestão ajudou?</SM>
            <div style={{ display: 'flex', gap: 2 }}>
              <Tooltip content="Útil"><IconButton size="small" isBasic aria-label="Sugestão útil" onClick={() => toast('success', 'Obrigado!', 'Feedback registrado só nesta demonstração.')} style={{ color: '#fff' }}><Icons.ThumbsUp /></IconButton></Tooltip>
              <Tooltip content="Não ajudou"><IconButton size="small" isBasic aria-label="Sugestão não ajudou" onClick={() => toast('info', 'Anotado', 'Feedback registrado só nesta demonstração.')} style={{ color: '#fff' }}><Icons.ThumbsDown /></IconButton></Tooltip>
            </div>
          </div>
        </BotCard>

        <Panel>
          <Accordion level={3} isExpandable defaultExpandedSections={[0, 1, 2]}>
            <Accordion.Section>
              <Accordion.Header><Accordion.Label>Cliente</Accordion.Label></Accordion.Header>
              <Accordion.Panel>
                <div style={{ display: 'flex', gap: 12, alignItems: 'center', marginBottom: 12 }}>
                  <Avatar size="large" backgroundColor="#1b2552" foregroundColor="#fff" surfaceColor="#fff"><Avatar.Text>{initialsOf(selected.customer_name)}</Avatar.Text></Avatar>
                  <div>
                    <MD isBold style={{ color: '#0e152f' }}>{selected.customer_name}</MD>
                    <SM style={{ color: '#50597a' }}>Cliente via {selected.source}</SM>
                  </div>
                </div>
                <Dl><dt>Pedido</dt><dd><Code size="small">{selected.external_id}</Code></dd></Dl>
                <Dl><dt>Recebido</dt><dd>{hhmm(selected.created_at)} · há {timeAgo(selected.created_at)}</dd></Dl>
              </Accordion.Panel>
            </Accordion.Section>
            <Accordion.Section>
              <Accordion.Header><Accordion.Label>Propriedades</Accordion.Label></Accordion.Header>
              <Accordion.Panel>
                <div style={{ display: 'grid', gap: 12 }}>
                  <Field>
                    <Label>Status</Label>
                    <Combobox isCompact isEditable={false} selectionValue={selected.status}
                      renderValue={() => statusInfo(selected.status).label}
                      onChange={({ selectionValue }) => typeof selectionValue === 'string' && selectionValue !== selected.status && setStatus(selected, selectionValue as Status)}>
                      {STATUSES.map(s => <Option key={s.value} value={s.value} label={s.label} />)}
                    </Combobox>
                  </Field>
                  <Field>
                    <Label>Prioridade</Label>
                    <Combobox isCompact isEditable={false} selectionValue={meta.priority}
                      renderValue={() => priorityInfo(meta.priority).label}
                      onChange={({ selectionValue }) => typeof selectionValue === 'string' && store.patchMeta(selected.id, { priority: selectionValue as Priority })}>
                      {PRIORITIES.map(p => <Option key={p.value} value={p.value} label={p.label} />)}
                    </Combobox>
                  </Field>
                  <Field>
                    <Label>Responsável</Label>
                    <Combobox isCompact isEditable={false} selectionValue={meta.assignee}
                      renderValue={() => meta.assignee}
                      onChange={({ selectionValue }) => typeof selectionValue === 'string' && store.patchMeta(selected.id, { assignee: selectionValue })}>
                      {ASSIGNEES.map(a => <Option key={a} value={a} label={a} />)}
                    </Combobox>
                  </Field>
                  <Field>
                    <Label>Tags</Label>
                    <Combobox isCompact isMultiselectable selectionValue={meta.tags}
                      onChange={({ selectionValue }) => Array.isArray(selectionValue) && store.patchMeta(selected.id, { tags: selectionValue as string[] })}>
                      {SUGGESTED_TAGS.map(t => <Option key={t} value={t} label={t} />)}
                    </Combobox>
                  </Field>
                  <SM style={{ color: '#50597a' }}>O status é salvo na API. Prioridade, responsável e tags ficam só neste navegador.</SM>
                </div>
              </Accordion.Panel>
            </Accordion.Section>
            <Accordion.Section>
              <Accordion.Header><Accordion.Label>Atividade</Accordion.Label></Accordion.Header>
              <Accordion.Panel>
                <Timeline isAlternate={false}>
                  {[...thread].reverse().filter(m => m.from !== 'customer').slice(0, 5).map(m => (
                    <Timeline.Item key={m.id}>
                      <Timeline.Content>
                        <MD isBold>{m.from === 'bot' ? 'Bot analisou a mensagem' : m.from === 'agent' ? 'Resposta enviada' : m.from === 'note' ? 'Nota interna' : m.text}</MD>
                        <SM style={{ color: '#50597a' }}>{hhmm(m.at)}</SM>
                      </Timeline.Content>
                    </Timeline.Item>
                  ))}
                  <Timeline.Item>
                    <Timeline.Content>
                      <MD isBold>Log salvo no MongoDB</MD>
                      <SM style={{ color: '#50597a' }}>Auditoria do payload bruto</SM>
                    </Timeline.Content>
                  </Timeline.Item>
                </Timeline>
              </Accordion.Panel>
            </Accordion.Section>
          </Accordion>
        </Panel>
      </Right>
    </Grid3>
  );
}

const Dl = styled.dl`
  display: flex; justify-content: space-between; gap: 12px; margin: 0; padding: 8px 0; border-top: 1px solid var(--line); font-size: 13px;
  dt { color: var(--muted); } dd { margin: 0; color: var(--navy); font-weight: 600; text-align: right; }
`;
