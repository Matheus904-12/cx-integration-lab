import { useEffect, useMemo, useState } from 'react';
import styled from 'styled-components';
import { Button } from '@zendeskgarden/react-buttons';
import { Grid } from '@zendeskgarden/react-grid';
import { Progress, Skeleton } from '@zendeskgarden/react-loaders';
import { Avatar } from '@zendeskgarden/react-avatars';
import { Tag } from '@zendeskgarden/react-tags';
import { Tooltip } from '@zendeskgarden/react-tooltips';
import { Code, MD, SM, Span } from '@zendeskgarden/react-typography';
import { health, listTickets, seedDemo, type Health } from '../api';
import { detectIntent, DEMO_TICKETS } from '../bot';
import { SOURCES, STATUSES, type Ticket } from '../types';
import type { View } from '../components/Shell';
import FlowDiagram from '../components/FlowDiagram';
import { Icons } from '../icons';

const Hero = styled.section`
  position: relative;
  overflow: hidden;
  background: var(--navy);
  color: #fff;
  border-radius: var(--radius);
  padding: 44px 48px;
  display: grid;
  grid-template-columns: minmax(0, 1.05fr) minmax(0, 1fr);
  gap: 32px;
  align-items: center;
  box-shadow: var(--shadow);
  @media (max-width: 1200px) { grid-template-columns: 1fr; }
`;
const Live = styled.span`
  display: inline-flex; align-items: center; gap: 10px; padding: 7px 14px;
  border: 1px solid rgb(201 242 77 / .5); border-radius: 999px;
  font: 700 11px var(--font); letter-spacing: .12em; text-transform: uppercase; color: var(--lime);
  i { width: 9px; height: 9px; border-radius: 50%; background: var(--lime); border: 2px solid var(--navy); box-shadow: 0 0 0 1px var(--lime); display: block; }
`;
const H1 = styled.h1`
  font: 500 clamp(2.2rem, 4vw, 3.4rem)/1 var(--font); letter-spacing: -.045em; margin: 22px 0 16px; color: #fff;
  em { font-style: normal; color: var(--periwinkle); }
`;
const Lead = styled.p` color: #c4cbe6; font-size: 16px; line-height: 26px; margin: 0 0 28px; max-width: 46ch; `;
const Card = styled.div`
  background: var(--surface); border: 1px solid var(--line); border-radius: var(--radius); padding: 24px 24px 22px;
  box-shadow: var(--shadow); height: 100%; transition: transform .25s ease, box-shadow .25s ease;
  &:hover { transform: translateY(-4px); box-shadow: 0 1px 2px rgb(14 21 47 / .05), 0 34px 60px -30px rgb(14 21 47 / .45); }
`;
const Kpi = styled.button`
  all: unset; box-sizing: border-box; cursor: pointer; display: block; width: 100%; height: 100%;
  &:focus-visible { outline: 3px solid var(--indigo); outline-offset: 3px; border-radius: var(--radius); }
`;
const SectionTitle = styled.h2`
  font: 500 1.7rem/1.1 var(--font); letter-spacing: -.035em; color: var(--navy); margin: 0 0 18px;
`;
const Row = styled.div` display: flex; justify-content: space-between; align-items: center; gap: 12px; padding: 7px 0; `;

const greeting = () => {
  const h = new Date().getHours();
  if (h < 5) return 'Boa madrugada';
  if (h < 12) return 'Bom dia';
  if (h < 18) return 'Boa tarde';
  return 'Boa noite';
};

interface Props { onView: (v: View) => void; onOpen: (id: number) => void; refreshKey: number }

export default function HomePage({ onView, onOpen, refreshKey }: Props) {
  const [tickets, setTickets] = useState<Ticket[] | null>(null);
  const [h, setH] = useState<Health | 'down' | null>(null);
  const [checked, setChecked] = useState<Date | null>(null);
  const [seeding, setSeeding] = useState(false);
  const [tick, setTick] = useState(0);

  useEffect(() => {
    listTickets().then(setTickets).catch(() => setTickets([]));
  }, [refreshKey, tick]);
  useEffect(() => {
    health().then(setH).catch(() => setH('down')).finally(() => setChecked(new Date()));
  }, []);

  const total = tickets?.length ?? 0;
  const count = (s: string) => tickets?.filter(t => t.status === s).length ?? 0;
  const solved = count('solved');
  const pct = total ? Math.round((solved / total) * 100) : 0;

  const insights = useMemo(() => {
    const map = new Map<string, { label: string; n: number; first: Ticket }>();
    (tickets ?? []).filter(t => t.status !== 'solved').forEach(t => {
      const { intent } = detectIntent(t.description);
      const cur = map.get(intent.id);
      if (cur) cur.n += 1;
      else map.set(intent.id, { label: intent.label, n: 1, first: t });
    });
    return [...map.values()].sort((a, b) => b.n - a.n).slice(0, 3);
  }, [tickets]);

  const tag = (v?: string) =>
    v === 'ok' ? <Tag hue="green"><Tag.Avatar><Icons.CheckCircleFill /></Tag.Avatar><span>Operacional</span></Tag>
    : v === 'nao configurado' ? <Tag hue="grey"><span>Não configurado</span></Tag>
    : <Tag hue="red"><Tag.Avatar><Icons.Warning /></Tag.Avatar><span>Fora do ar</span></Tag>;
  const dbs = h && h !== 'down' ? h : null;

  const seed = async () => {
    setSeeding(true);
    await seedDemo(DEMO_TICKETS);
    setSeeding(false);
    setTick(t => t + 1);
  };

  return (
    <div className="rise">
      <Hero className="dots">
        <div>
          <Live><i />{h === 'down' ? 'API fora do ar' : 'Atendimento em tempo real'}</Live>
          <H1>{greeting()}, Matheus.<br /><em>Cada pedido vira um chamado.</em></H1>
          <Lead>
            O Hub recebe webhooks dos marketplaces, grava em dois bancos e entrega uma fila pronta para o time de CX, com um bot que sugere a próxima resposta.
          </Lead>
          <div style={{ display: 'flex', gap: 12, flexWrap: 'wrap' }}>
            <Button size="large" onClick={() => onView('workspace')} style={{ background: '#c9f24d', borderColor: '#c9f24d', color: '#0e152f', fontWeight: 600, borderRadius: 14 }}>
              <Button.StartIcon><Icons.ChatFill /></Button.StartIcon>
              Abrir espaço de trabalho
            </Button>
            <Button size="large" onClick={() => onView('new')} style={{ background: 'transparent', borderColor: 'rgb(255 255 255 / .55)', color: '#fff', fontWeight: 600, borderRadius: 14 }}>
              <Button.StartIcon><Icons.PlusCircle /></Button.StartIcon>
              Simular um webhook
            </Button>
          </div>
        </div>
        <FlowDiagram />
      </Hero>

      <Grid style={{ padding: 0, marginTop: 28 }}>
        <Grid.Row>
          {STATUSES.map(s => (
            <Grid.Col key={s.value} sm={6} md={3} style={{ marginBottom: 16 }}>
              <Kpi onClick={() => onView('queue')} aria-label={`${s.label}: ver na fila`}>
                <Card>
                  <span className="eyebrow">{s.label}</span>
                  <div className="gradient-num" style={{ fontSize: 64, margin: '18px 0 12px' }}>
                    {tickets === null ? <Skeleton width="60px" height="48px" /> : count(s.value)}
                  </div>
                  <Tag hue={s.hue} size="small"><span>{s.value === 'solved' ? `${pct}% do total` : 'na fila'}</span></Tag>
                </Card>
              </Kpi>
            </Grid.Col>
          ))}
        </Grid.Row>
      </Grid>

      {tickets !== null && total === 0 && (
        <Card style={{ marginTop: 12, textAlign: 'center', padding: 40 }}>
          <SectionTitle>Nenhum chamado ainda</SectionTitle>
          <MD style={{ color: '#50597a', marginBottom: 20 }}>
            Crie 5 chamados de exemplo, com mensagens reais de marketplace, para explorar o espaço de trabalho e o bot.
          </MD>
          <Button isPrimary size="large" onClick={seed} disabled={seeding} style={{ borderRadius: 14 }}>
            <Button.StartIcon><Icons.Sparkle /></Button.StartIcon>
            {seeding ? 'Criando…' : 'Criar chamados de exemplo'}
          </Button>
        </Card>
      )}

      <Grid style={{ padding: 0, marginTop: 28 }}>
        <Grid.Row>
          <Grid.Col md={6} style={{ marginBottom: 20 }}>
            <Card>
              <div style={{ display: 'flex', alignItems: 'center', gap: 12, marginBottom: 14 }}>
                <Avatar size="medium" backgroundColor="#0e152f" foregroundColor="#c9f24d" surfaceColor="#fff"><Icons.BotFill /></Avatar>
                <div>
                  <SectionTitle style={{ margin: 0, fontSize: '1.3rem' }}>Recomendações do bot</SectionTitle>
                  <SM style={{ color: '#50597a' }}>Regras simples por palavra-chave, sem IA</SM>
                </div>
              </div>
              {tickets === null && <Skeleton height="90px" />}
              {tickets !== null && insights.length === 0 && (
                <SM style={{ color: '#50597a' }}>Nada pendente. Quando chegarem chamados em aberto, o bot agrupa os assuntos aqui.</SM>
              )}
              {insights.map(i => (
                <Row key={i.label}>
                  <span>
                    <MD isBold>{i.label}</MD>
                    <SM style={{ color: '#50597a' }}>{i.n} {i.n === 1 ? 'chamado' : 'chamados'} em aberto</SM>
                  </span>
                  <Button size="small" onClick={() => onOpen(i.first.id)}>Atender</Button>
                </Row>
              ))}
            </Card>
          </Grid.Col>
          <Grid.Col md={3} style={{ marginBottom: 20 }}>
            <Card>
              <span className="eyebrow">Origem</span>
              <div style={{ marginTop: 16, display: 'grid', gap: 12 }}>
                {SOURCES.map(src => {
                  const n = tickets?.filter(t => t.source === src).length ?? 0;
                  return (
                    <div key={src}>
                      <SM style={{ display: 'flex', justifyContent: 'space-between' }}><span>{src}</span><Span isBold>{n}</Span></SM>
                      <Progress value={total ? Math.round((n / total) * 100) : 0} size="small" aria-label={src} />
                    </div>
                  );
                })}
              </div>
            </Card>
          </Grid.Col>
          <Grid.Col md={3} style={{ marginBottom: 20 }}>
            <Card>
              <span className="eyebrow">Saúde</span>
              <div style={{ marginTop: 14 }}>
                <Row><SM>API</SM>{h === null ? <Skeleton width="80px" /> : h === 'down' ? tag('falha') : tag('ok')}</Row>
                <Row><SM>Postgres</SM>{h === null ? <Skeleton width="80px" /> : tag(dbs?.postgres)}</Row>
                <Row><SM>MongoDB</SM>{h === null ? <Skeleton width="80px" /> : tag(dbs?.mongo)}</Row>
              </div>
              <Tooltip content="Rota usada pelo health check da hospedagem">
                <SM style={{ marginTop: 10, color: '#50597a' }}>
                  <Code size="small">GET /health</Code> {checked ? `às ${checked.toLocaleTimeString('pt-BR', { hour: '2-digit', minute: '2-digit' })}` : '…'}
                </SM>
              </Tooltip>
            </Card>
          </Grid.Col>
        </Grid.Row>
      </Grid>
    </div>
  );
}
