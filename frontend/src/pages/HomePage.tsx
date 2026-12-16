import { useEffect, useState } from 'react';
import styled from 'styled-components';
import { Anchor, Button } from '@zendeskgarden/react-buttons';
import { Grid } from '@zendeskgarden/react-grid';
import { Progress, Skeleton } from '@zendeskgarden/react-loaders';
import { Tag } from '@zendeskgarden/react-tags';
import { LG, MD, SM, XL, XXL } from '@zendeskgarden/react-typography';
import { health, listTickets, type Health } from '../api';
import { SOURCES, STATUSES, type Ticket } from '../types';
import type { View } from '../components/Shell';
import { SparkleIcon } from '../components/icons';

const Card = styled.div`
  border: 1px solid #d8dcde;
  border-radius: 12px;
  padding: 20px;
  height: 100%;
`;
const Empty = styled.div`
  border: 1px solid #d8dcde;
  border-radius: 12px;
  padding: 40px 24px;
  text-align: center;
`;
const Pill = styled.button`
  border: 0;
  border-radius: 20px;
  background: #f0f1f2;
  padding: 10px 16px;
  font: inherit;
  cursor: pointer;
  &:hover { background: #e4e6e8; }
  &:focus-visible { outline: 2px solid #1f73b7; }
`;

const greeting = () => {
  const h = new Date().getHours();
  if (h < 5) return 'Boa madrugada';
  if (h < 12) return 'Bom dia';
  if (h < 18) return 'Boa tarde';
  return 'Boa noite';
};

interface Props { onView: (v: View) => void; onAsk: (q: string) => void }

export default function HomePage({ onView, onAsk }: Props) {
  const [tickets, setTickets] = useState<Ticket[] | null>(null);
  const [h, setH] = useState<Health | 'down' | null>(null);
  const [checked, setChecked] = useState<Date | null>(null);

  useEffect(() => {
    listTickets().then(setTickets).catch(() => setTickets([]));
    health().then(setH).catch(() => setH('down')).finally(() => setChecked(new Date()));
  }, []);

  const total = tickets?.length ?? 0;
  const solved = tickets?.filter(t => t.status === 'solved').length ?? 0;
  const fresh = tickets?.filter(t => t.status === 'new').length ?? 0;
  const pct = total ? Math.round((solved / total) * 100) : 0;

  const tagFor = (v: string | undefined) =>
    v === 'ok' ? <Tag hue="green"><span>Operacional</span></Tag>
    : v === 'nao configurado' ? <Tag hue="grey"><span>Não configurado</span></Tag>
    : <Tag hue="red"><span>Fora do ar</span></Tag>;

  const dbs = h && h !== 'down' ? h : null;

  return (
    <div>
      <XXL tag="h1" style={{ fontWeight: 400 }}>{greeting()}</XXL>
      <LG style={{ color: '#68737d', display: 'flex', alignItems: 'center', gap: 8 }}>
        Obter ajuda do guia do projeto <span style={{ color: '#7b4fc0' }}><SparkleIcon /></span>
      </LG>

      <div style={{ display: 'flex', flexWrap: 'wrap', gap: 8, margin: '20px 0 48px' }}>
        <Pill onClick={() => onAsk('Como o webhook chega?')}>Como o webhook chega?</Pill>
        <Pill onClick={() => onAsk('Onde ficam os logs?')}>Onde ficam os logs?</Pill>
        <Pill onClick={() => onAsk('Que componentes do Garden são usados?')}>Que componentes do Garden são usados?</Pill>
        <Button isBasic onClick={() => onView('about')} style={{ fontWeight: 600 }}>Mostrar mais</Button>
      </div>

      <XL tag="h2" style={{ fontWeight: 400, marginBottom: 16 }}>Recomendações</XL>
      {tickets === null ? (
        <Skeleton height="160px" />
      ) : fresh > 0 ? (
        <Card style={{ height: 'auto' }}>
          <MD isBold>{fresh} {fresh === 1 ? 'chamado novo aguardando' : 'chamados novos aguardando'} atendimento</MD>
          <SM style={{ margin: '4px 0 12px' }}>Chamados no status "Novo" ainda não foram abertos por um agente.</SM>
          <Button onClick={() => onView('queue')}>Ver fila de atendimento</Button>
        </Card>
      ) : (
        <Empty>
          <svg width="120" height="80" viewBox="0 0 120 80" aria-hidden="true" style={{ marginBottom: 12 }}>
            <circle cx="60" cy="40" r="36" fill="#f3edfb" />
            <rect x="34" y="30" width="52" height="30" rx="6" fill="#e4e6e8" />
            <rect x="52" y="14" width="18" height="18" rx="4" fill="#7b4fc0" />
            <path d="M56 23l3 3 6-6" stroke="#fff" strokeWidth="2" fill="none" strokeLinecap="round" strokeLinejoin="round" />
          </svg>
          <MD>Nenhuma recomendação à vista</MD>
          <SM>Quando houver chamados novos para atender, eles serão exibidos aqui.</SM>
          <Anchor href="#" onClick={e => { e.preventDefault(); onView('about'); }}>Saiba mais sobre o projeto</Anchor>
        </Empty>
      )}

      <XL tag="h2" style={{ fontWeight: 400, margin: '40px 0 16px' }}>Uso</XL>
      <Grid style={{ padding: 0 }}>
        <Grid.Row>
          <Grid.Col md={4} style={{ marginBottom: 16 }}>
            <Card>
              <Anchor href="#" onClick={e => { e.preventDefault(); onView('queue'); }}><b>Chamados resolvidos</b></Anchor>
              <LG isBold style={{ margin: '12px 0 4px' }}>{tickets === null ? <Skeleton width="80px" /> : `${solved} de ${total}`}</LG>
              <Progress value={pct} size="small" aria-label="Taxa de resolução" />
              <SM style={{ marginTop: 8 }}>Taxa de resolução: <b>{pct}%</b></SM>
              <div style={{ marginTop: 12, display: 'flex', flexWrap: 'wrap', gap: 6 }}>
                {STATUSES.map(s => (
                  <Tag key={s.value} hue={s.hue} size="small">
                    <span>{s.label}: {tickets?.filter(t => t.status === s.value).length ?? 0}</span>
                  </Tag>
                ))}
              </div>
            </Card>
          </Grid.Col>
          <Grid.Col md={4} style={{ marginBottom: 16 }}>
            <Card>
              <Anchor href="#" onClick={e => { e.preventDefault(); onView('queue'); }}><b>Origem dos chamados</b></Anchor>
              <div style={{ marginTop: 12, display: 'grid', gap: 10 }}>
                {SOURCES.map(src => {
                  const n = tickets?.filter(t => t.source === src).length ?? 0;
                  return (
                    <div key={src}>
                      <SM style={{ display: 'flex', justifyContent: 'space-between' }}><span>{src}</span><b>{n}</b></SM>
                      <Progress value={total ? Math.round((n / total) * 100) : 0} size="small" aria-label={src} />
                    </div>
                  );
                })}
              </div>
            </Card>
          </Grid.Col>
          <Grid.Col md={4} style={{ marginBottom: 16 }}>
            <Card>
              <Anchor href={`${import.meta.env.VITE_API_URL || 'http://127.0.0.1:8000'}/docs`} target="_blank" rel="noopener noreferrer"><b>Saúde da API</b></Anchor>
              <div style={{ marginTop: 12, display: 'grid', gap: 10 }}>
                <SM style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                  <span>API</span>{h === null ? <Skeleton width="80px" /> : h === 'down' ? tagFor('falha') : tagFor('ok')}
                </SM>
                <SM style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                  <span>PostgreSQL (tickets)</span>{h === null ? <Skeleton width="80px" /> : tagFor(dbs?.postgres)}
                </SM>
                <SM style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                  <span>MongoDB (auditoria)</span>{h === null ? <Skeleton width="80px" /> : tagFor(dbs?.mongo)}
                </SM>
              </div>
              <SM style={{ marginTop: 12, color: '#68737d' }}>
                {checked ? `Verificado às ${checked.toLocaleTimeString('pt-BR', { hour: '2-digit', minute: '2-digit' })}` : 'Verificando…'}
              </SM>
            </Card>
          </Grid.Col>
        </Grid.Row>
      </Grid>
    </div>
  );
}
