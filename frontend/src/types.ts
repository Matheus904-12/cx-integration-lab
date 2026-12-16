export type Status = 'new' | 'open' | 'pending' | 'solved';

export interface Ticket {
  id: number;
  external_id: string;
  source: string;
  customer_name: string;
  description: string;
  status: Status;
  created_at: string;
}

export interface NewTicket {
  external_id: string;
  source: string;
  customer_name: string;
  description: string;
}

export const STATUSES: { value: Status; label: string; hue: string }[] = [
  { value: 'new', label: 'Novo', hue: 'yellow' },
  { value: 'open', label: 'Aberto', hue: 'red' },
  { value: 'pending', label: 'Pendente', hue: 'blue' },
  { value: 'solved', label: 'Resolvido', hue: 'green' }
];

export const SOURCES = ['Mercado Livre', 'Shopee', 'Magalu', 'Amazon'];

export const statusInfo = (s: string) => STATUSES.find(x => x.value === s) ?? STATUSES[0];

export type Priority = 'low' | 'normal' | 'high' | 'urgent';

export const PRIORITIES: { value: Priority; label: string; hue: string }[] = [
  { value: 'low', label: 'Baixa', hue: 'grey' },
  { value: 'normal', label: 'Normal', hue: 'blue' },
  { value: 'high', label: 'Alta', hue: 'orange' },
  { value: 'urgent', label: 'Urgente', hue: 'red' }
];

export const priorityInfo = (p: Priority) => PRIORITIES.find(x => x.value === p) ?? PRIORITIES[1]!;

export const ASSIGNEES = ['Sem responsável', 'Você', 'Equipe CX', 'Bot de triagem'];

export const SOURCE_HUE: Record<string, string> = {
  'Mercado Livre': 'yellow',
  Shopee: 'orange',
  Magalu: 'blue',
  Amazon: 'grey'
};

export interface Message {
  id: string;
  from: 'customer' | 'agent' | 'bot' | 'note' | 'system';
  text: string;
  at: string;
}

export interface TicketMeta {
  priority: Priority;
  assignee: string;
  tags: string[];
  analyzed: boolean;
}

export const subjectOf = (description: string) => {
  const first = description.split(/[.!?\n]/)[0]?.trim() || description;
  return first.length > 64 ? `${first.slice(0, 61)}…` : first;
};

export const initialsOf = (name: string) =>
  name.split(' ').filter(Boolean).slice(0, 2).map(p => p[0]!.toUpperCase()).join('');

export const timeAgo = (iso: string) => {
  const d = new Date(iso.endsWith('Z') || iso.includes('+') ? iso : `${iso}Z`).getTime();
  const m = Math.max(0, Math.round((Date.now() - d) / 60000));
  if (m < 1) return 'agora';
  if (m < 60) return `${m} min`;
  const h = Math.round(m / 60);
  if (h < 24) return `${h} h`;
  return `${Math.round(h / 24)} d`;
};
