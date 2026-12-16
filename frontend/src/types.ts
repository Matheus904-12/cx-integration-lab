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
