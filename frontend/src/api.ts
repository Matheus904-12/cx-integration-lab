import type { NewTicket, Status, Ticket } from './types';

export const API_URL = (import.meta.env.VITE_API_URL || 'http://127.0.0.1:8000').replace(/\/$/, '');
// Atenção: variáveis VITE_* ficam visíveis no navegador. Não é um segredo,
// serve só para a demo falar com uma API que exige X-API-Key.
const API_KEY = import.meta.env.VITE_API_KEY as string | undefined;

export class ApiError extends Error {
  status: number;
  constructor(status: number, message: string) {
    super(message);
    this.status = status;
  }
}

async function request<T>(path: string, init: RequestInit = {}): Promise<T> {
  const headers: Record<string, string> = { ...(init.headers as Record<string, string>) };
  if (init.body) headers['Content-Type'] = 'application/json';
  if (API_KEY) headers['X-API-Key'] = API_KEY;

  let res: Response;
  try {
    res = await fetch(`${API_URL}${path}`, { ...init, headers });
  } catch {
    throw new ApiError(0, 'Sem conexão com o servidor');
  }
  if (!res.ok) {
    let detail = `Erro ${res.status}`;
    try {
      const body = await res.json();
      if (typeof body.detail === 'string') detail = body.detail;
    } catch {
      /* corpo sem JSON */
    }
    throw new ApiError(res.status, detail);
  }
  return res.json() as Promise<T>;
}

export const listTickets = () => request<Ticket[]>('/tickets/?limit=500');

export const createTicket = (t: NewTicket) =>
  request<Ticket>('/tickets/', { method: 'POST', body: JSON.stringify(t) });

export const updateStatus = (id: number, status: Status) =>
  request<Ticket>(`/tickets/${id}`, { method: 'PATCH', body: JSON.stringify({ status }) });

export interface Health { api: string; postgres: string; mongo: string }

export const health = () => request<Health>('/health');

export async function seedDemo(items: { source: string; customer_name: string; description: string }[]) {
  const stamp = Date.now().toString(36).toUpperCase().slice(-5);
  const prefix: Record<string, string> = { 'Mercado Livre': 'MLB', Shopee: 'SHP', Magalu: 'MGL', Amazon: 'AMZ' };
  const results = await Promise.allSettled(
    items.map((it, i) =>
      createTicket({ ...it, external_id: `${prefix[it.source] ?? 'EXT'}-${stamp}${i}` })
    )
  );
  return results.filter(r => r.status === 'fulfilled').length;
}
