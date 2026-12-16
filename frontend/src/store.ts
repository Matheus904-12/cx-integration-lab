import { useCallback, useState } from 'react';
import { detectIntent } from './bot';
import type { Message, Ticket, TicketMeta } from './types';

const DEFAULT_META: TicketMeta = { priority: 'normal', assignee: 'Sem responsável', tags: [], analyzed: false };

let seq = 0;
export const uid = () => `m${Date.now().toString(36)}${seq++}`;

/** Estado local da demonstração (conversas, prioridade, responsável, tags). Não é salvo na API. */
export function useWorkspaceStore() {
  const [threads, setThreads] = useState<Record<number, Message[]>>({});
  const [metas, setMetas] = useState<Record<number, TicketMeta>>({});

  const baseThread = (t: Ticket): Message[] => [
    { id: `s${t.id}`, from: 'system', text: `Chamado recebido via ${t.source}`, at: t.created_at },
    { id: `c${t.id}`, from: 'customer', text: t.description, at: t.created_at }
  ];

  const thread = (t: Ticket) => threads[t.id] ?? baseThread(t);
  const meta = (id: number) => metas[id] ?? DEFAULT_META;

  const push = useCallback((t: Ticket, m: Omit<Message, 'id' | 'at'>) => {
    setThreads(prev => ({
      ...prev,
      [t.id]: [...(prev[t.id] ?? baseThread(t)), { ...m, id: uid(), at: new Date().toISOString() }]
    }));
  }, []);

  const patchMeta = useCallback((id: number, patch: Partial<TicketMeta>) => {
    setMetas(prev => ({ ...prev, [id]: { ...(prev[id] ?? DEFAULT_META), ...patch } }));
  }, []);

  const analyze = useCallback((t: Ticket) => {
    const { intent, matched } = detectIntent(t.description);
    push(t, {
      from: 'bot',
      text: matched.length
        ? `Analisei a mensagem e encontrei: ${matched.map(m => `"${m}"`).join(', ')}. Parece um caso de ${intent.label.toLowerCase()}. Deixei uma resposta sugerida e uma macro no painel ao lado.`
        : 'Não identifiquei um assunto específico, então sugiro uma resposta padrão. Confira o painel ao lado.'
    });
    patchMeta(t.id, { analyzed: true });
  }, [push, patchMeta]);

  return { thread, meta, push, patchMeta, analyze };
}

export type WorkspaceStore = ReturnType<typeof useWorkspaceStore>;
