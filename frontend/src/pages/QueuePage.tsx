import { useCallback, useEffect, useMemo, useState } from 'react';
import { Anchor, Button } from '@zendeskgarden/react-buttons';
import { Checkbox, Field, MediaInput, Label, Toggle } from '@zendeskgarden/react-forms';
import { Combobox, Field as DField, Label as DLabel, Option, Menu, Item } from '@zendeskgarden/react-dropdowns';
import { Grid } from '@zendeskgarden/react-grid';
import { Notification, useToast, Title as NTitle, GlobalAlert } from '@zendeskgarden/react-notifications';
import { Progress, Skeleton, Spinner } from '@zendeskgarden/react-loaders';
import { OffsetPagination } from '@zendeskgarden/react-pagination';
import { Body, Cell, Head, HeaderCell, Row, Table } from '@zendeskgarden/react-tables';
import { Tab, TabList, TabPanel, Tabs } from '@zendeskgarden/react-tabs';
import { Tag } from '@zendeskgarden/react-tags';
import { Tooltip } from '@zendeskgarden/react-tooltips';
import { Avatar } from '@zendeskgarden/react-avatars';
import { Ellipsis, MD, Span } from '@zendeskgarden/react-typography';
import { ApiError, listTickets, updateStatus } from '../api';
import { SOURCE_HUE, SOURCES, STATUSES, statusInfo, type Status, type Ticket } from '../types';
import { Icons } from '../icons';

const PAGE_SIZE = 8;
const ALL = 'all';

const initials = (name: string) =>
  name.split(' ').filter(Boolean).slice(0, 2).map(p => p[0]!.toUpperCase()).join('');

const fmt = (iso: string) =>
  new Date(iso).toLocaleString('pt-BR', { day: '2-digit', month: '2-digit', hour: '2-digit', minute: '2-digit' });

export default function QueuePage({ refreshKey, goTo, search, onSearch, onOpen }: { refreshKey: number; goTo: (v: 'new') => void; search: string; onSearch: (q: string) => void; onOpen: (id: number) => void }) {
  const { addToast } = useToast();
  const [tickets, setTickets] = useState<Ticket[]>([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [offline, setOffline] = useState(false);
  const [statusFilter, setStatusFilter] = useState<string>(ALL);
  const [source, setSource] = useState<string>(ALL);
  const [auto, setAuto] = useState(false);
  const [page, setPage] = useState(1);
  const [selected, setSelected] = useState<Set<number>>(new Set());

  const load = useCallback(async (silent = false) => {
    if (silent) setRefreshing(true);
    try {
      setTickets(await listTickets());
      setOffline(false);
    } catch (e) {
      setOffline(true);
      if (!silent) console.error(e);
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  }, []);

  useEffect(() => { load(); }, [load, refreshKey]);

  useEffect(() => {
    if (!auto) return;
    const id = setInterval(() => load(true), 15000);
    return () => clearInterval(id);
  }, [auto, load]);

  const toast = (type: 'success' | 'error', title: string, text: string) =>
    addToast(({ close }) => (
      <Notification type={type}>
        <NTitle>{title}</NTitle>
        {text}
        <Notification.Close aria-label="Fechar" onClick={close} />
      </Notification>
    ));

  const change = async (ticket: Ticket, status: Status) => {
    try {
      const updated = await updateStatus(ticket.id, status);
      setTickets(ts => ts.map(t => (t.id === updated.id ? updated : t)));
      toast('success', 'Status atualizado', `${ticket.external_id} agora está ${statusInfo(status).label.toLowerCase()}.`);
    } catch (e) {
      toast('error', 'Não foi possível atualizar', e instanceof ApiError ? e.message : 'Erro inesperado');
    }
  };

  const bulk = async (status: Status) => {
    const ids = [...selected];
    const results = await Promise.allSettled(ids.map(id => updateStatus(id, status)));
    const ok = results.filter(r => r.status === 'fulfilled').length;
    setSelected(new Set());
    await load(true);
    toast(ok === ids.length ? 'success' : 'error', 'Atualização em massa', `${ok} de ${ids.length} chamados marcados como ${statusInfo(status).label.toLowerCase()}.`);
  };

  const countBySource = (s: string) => (s === ALL ? tickets.length : tickets.filter(t => t.source === s).length);

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    return tickets.filter(t =>
      (source === ALL || t.source === source) &&
      (statusFilter === ALL || t.status === statusFilter) &&
      (!q || [t.external_id, t.customer_name, t.description].some(v => v.toLowerCase().includes(q)))
    );
  }, [tickets, source, statusFilter, search]);

  const totalPages = Math.max(1, Math.ceil(filtered.length / PAGE_SIZE));
  const current = Math.min(page, totalPages);
  const rows = filtered.slice((current - 1) * PAGE_SIZE, current * PAGE_SIZE);

  const solved = tickets.filter(t => t.status === 'solved').length;
  const pct = tickets.length ? Math.round((solved / tickets.length) * 100) : 0;
  const allChecked = rows.length > 0 && rows.every(t => selected.has(t.id));
  const someChecked = rows.some(t => selected.has(t.id)) && !allChecked;

  const toggleAll = () =>
    setSelected(prev => {
      const next = new Set(prev);
      rows.forEach(t => (allChecked ? next.delete(t.id) : next.add(t.id)));
      return next;
    });

  const toggleOne = (id: number) =>
    setSelected(prev => {
      const next = new Set(prev);
      if (next.has(id)) next.delete(id);
      else next.add(id);
      return next;
    });

  return (
    <div>
      {offline && (
        <GlobalAlert type="warning" style={{ marginBottom: 16, borderRadius: 4 }}>
          <GlobalAlert.Content>
            <GlobalAlert.Title>API indisponível</GlobalAlert.Title>
            Não foi possível falar com o servidor. Tente de novo em instantes.
          </GlobalAlert.Content>
          <GlobalAlert.Button onClick={() => load(true)}>Tentar de novo</GlobalAlert.Button>
        </GlobalAlert>
      )}

      <div className="rise" style={{ display: 'flex', alignItems: 'flex-end', justifyContent: 'space-between', gap: 16, flexWrap: 'wrap', marginBottom: 22 }}>
        <div>
          <span className="eyebrow">Fila de atendimento</span>
          <h1 className="display" style={{ fontSize: 'clamp(2rem, 3.4vw, 2.8rem)', margin: '10px 0 0' }}>Todos os chamados</h1>
        </div>
        <Button isPrimary onClick={() => goTo('new')} style={{ borderRadius: 12 }}>
          <Button.StartIcon><Icons.PlusCircleFill /></Button.StartIcon>
          Novo chamado
        </Button>
      </div>

      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(190px, 1fr))', gap: 14, marginBottom: 22 }}>
        {STATUSES.map(s => (
          <button key={s.value} onClick={() => { setStatusFilter(s.value); setPage(1); }}
            style={{ all: 'unset', cursor: 'pointer', boxSizing: 'border-box', background: 'var(--surface)', border: '1px solid var(--line)', borderRadius: 20, padding: '16px 18px', boxShadow: statusFilter === s.value ? '0 0 0 2px var(--indigo)' : 'none' }}>
            <span className="eyebrow">{s.label}</span>
            <div className="gradient-num" style={{ fontSize: 40, lineHeight: 1.1, marginTop: 6 }}>
              {loading ? <Skeleton width="40px" /> : tickets.filter(t => t.status === s.value).length}
            </div>
          </button>
        ))}
        <div style={{ background: 'var(--navy)', color: '#fff', borderRadius: 20, padding: '16px 18px' }}>
          <span className="eyebrow" style={{ color: '#c9f24d' }}>Taxa de resolução</span>
          <div style={{ fontSize: 40, lineHeight: 1.1, marginTop: 6, fontWeight: 500, letterSpacing: '-.04em' }}>{pct}%</div>
          <Progress value={pct} size="small" color="#c9f24d" aria-label="Taxa de resolução" style={{ marginTop: 8 }} />
        </div>
      </div>

      <div style={{ background: 'var(--surface)', border: '1px solid var(--line)', borderRadius: 24, padding: 22, boxShadow: 'var(--shadow)' }}>
      <Grid style={{ padding: 0, marginBottom: 12 }}>
        <Grid.Row alignItems="end">
          <Grid.Col md={4} style={{ marginBottom: 8 }}>
            <Field>
              <Label>Buscar</Label>
              <MediaInput
                start={<Icons.Search />}
                value={search}
                placeholder="Pedido, cliente ou mensagem"
                onChange={e => { onSearch(e.target.value); setPage(1); }}
              />
            </Field>
          </Grid.Col>
          <Grid.Col md={3} style={{ marginBottom: 8 }}>
            <DField>
              <DLabel>Status</DLabel>
              <Combobox
                isEditable={false}
                selectionValue={statusFilter}
                renderValue={() => (statusFilter === ALL ? 'Todos os status' : statusInfo(statusFilter).label)}
                onChange={({ selectionValue }) => {
                  if (typeof selectionValue === 'string') { setStatusFilter(selectionValue); setPage(1); }
                }}
              >
                <Option value={ALL} label="Todos os status" />
                {STATUSES.map(s => <Option key={s.value} value={s.value} label={s.label} />)}
              </Combobox>
            </DField>
          </Grid.Col>
          <Grid.Col md={3} style={{ marginBottom: 14 }}>
            <Field>
              <Toggle checked={auto} onChange={e => setAuto(e.target.checked)}>
                <Label isRegular>Atualizar a cada 15 s</Label>
              </Toggle>
            </Field>
          </Grid.Col>
          <Grid.Col md={2} style={{ marginBottom: 8, textAlign: 'right' }}>
            <Tooltip content="Buscar chamados novos agora">
              <Button onClick={() => load(true)} disabled={refreshing}>
                {refreshing ? <Spinner size="16" /> : <Button.StartIcon><Icons.Retweet /></Button.StartIcon>}
                Atualizar
              </Button>
            </Tooltip>
          </Grid.Col>
        </Grid.Row>
      </Grid>

      <Tabs selectedItem={source} onChange={s => { setSource(s); setPage(1); }}>
        <TabList>
          {[ALL, ...SOURCES].map(s => (
            <Tab key={s} item={s}>
              {s === ALL ? 'Todos' : s} ({countBySource(s)})
            </Tab>
          ))}
        </TabList>
        {[ALL, ...SOURCES].map(s => (
          <TabPanel key={s} item={s}>
            {s === source && (<>
            {selected.size > 0 && (
              <div style={{ display: 'flex', gap: 8, alignItems: 'center', padding: '12px 0' }}>
                <MD isBold>{selected.size} selecionado(s)</MD>
                <Button size="small" onClick={() => bulk('solved')}>Marcar como resolvido</Button>
                <Button size="small" onClick={() => bulk('open')}>Reabrir</Button>
                <Button size="small" isBasic onClick={() => setSelected(new Set())}>Limpar</Button>
              </div>
            )}

            <div style={{ overflowX: 'auto', marginTop: 12 }}>
              <Table>
                <Head>
                  <Row>
                    <HeaderCell isMinimum>
                      <Field>
                        <Checkbox checked={allChecked} indeterminate={someChecked} onChange={toggleAll}>
                          <Label hidden>Selecionar todos</Label>
                        </Checkbox>
                      </Field>
                    </HeaderCell>
                    <HeaderCell>Pedido</HeaderCell>
                    <HeaderCell>Cliente</HeaderCell>
                    <HeaderCell>Origem</HeaderCell>
                    <HeaderCell width="26%">Mensagem</HeaderCell>
                    <HeaderCell>Status</HeaderCell>
                    <HeaderCell>Criado</HeaderCell>
                    <HeaderCell isMinimum><Span hidden>Ações</Span></HeaderCell>
                  </Row>
                </Head>
                <Body>
                  {loading &&
                    [0, 1, 2, 3].map(i => (
                      <Row key={i}>
                        <Cell colSpan={8}><Skeleton height="20px" /></Cell>
                      </Row>
                    ))}
                  {!loading && rows.length === 0 && (
                    <Row>
                      <Cell colSpan={8} style={{ textAlign: 'center', padding: 32 }}>
                        <MD>Nenhum chamado encontrado.</MD>
                        <Button isLink onClick={() => goTo('new')}>Criar o primeiro chamado</Button>
                      </Cell>
                    </Row>
                  )}
                  {rows.map(t => {
                    const info = statusInfo(t.status);
                    return (
                      <Row key={t.id} isSelected={selected.has(t.id)}>
                        <Cell isMinimum>
                          <Field>
                            <Checkbox checked={selected.has(t.id)} onChange={() => toggleOne(t.id)}>
                              <Label hidden>Selecionar {t.external_id}</Label>
                            </Checkbox>
                          </Field>
                        </Cell>
                        <Cell><Anchor href="#" onClick={e => { e.preventDefault(); onOpen(t.id); }}><b>{t.external_id}</b></Anchor></Cell>
                        <Cell>
                          <span style={{ display: 'inline-flex', alignItems: 'center', gap: 8, whiteSpace: 'nowrap' }}>
                            <Avatar size="extrasmall" backgroundColor="#1b2552" foregroundColor="#fff" surfaceColor="#fff">
                              <Avatar.Text>{initials(t.customer_name)}</Avatar.Text>
                            </Avatar>
                            {t.customer_name}
                          </span>
                        </Cell>
                        <Cell><Tag hue={SOURCE_HUE[t.source] ?? 'grey'}><span>{t.source}</span></Tag></Cell>
                        <Cell>
                          <Tooltip content={t.description} size="large">
                            <Ellipsis style={{ maxWidth: 180 }} tabIndex={0}>{t.description}</Ellipsis>
                          </Tooltip>
                        </Cell>
                        <Cell><Tag hue={info.hue}><Tag.Avatar><Icons.CircleSm /></Tag.Avatar><span>{info.label}</span></Tag></Cell>
                        <Cell>{fmt(t.created_at)}</Cell>
                        <Cell isMinimum>
                          <Menu
                            button={props => (
                              <Button {...props} isBasic size="small" style={{ minWidth: 0, padding: 6 }} aria-label={`Ações do chamado ${t.external_id}`}>
                                <Button.EndIcon><Icons.Overflow /></Button.EndIcon>
                              </Button>
                            )}
                            onChange={change_ => {
                              const v = (change_ as { value?: string }).value;
                              if (v === 'details') onOpen(t.id);
                              else if (v) change(t, v as Status);
                            }}
                          >
                            <Item value="details">Ver detalhes</Item>
                            {STATUSES.filter(s => s.value !== t.status).map(s => (
                              <Item key={s.value} value={s.value}>Marcar como {s.label.toLowerCase()}</Item>
                            ))}
                          </Menu>
                        </Cell>
                      </Row>
                    );
                  })}
                </Body>
              </Table>
            </div>
            </>)}
          </TabPanel>
        ))}
      </Tabs>

      {totalPages > 1 && (
        <div style={{ display: 'flex', justifyContent: 'center', marginTop: 16 }}>
          <OffsetPagination currentPage={current} totalPages={totalPages} onChange={setPage} />
        </div>
      )}

      </div>
    </div>
  );
}
