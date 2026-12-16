import type { Priority, Status, Ticket } from './types';

// Bot de demonstração: regras simples por palavras-chave, sem IA.
export interface Intent {
  id: string;
  label: string;
  keys: string[];
  priority: Priority;
  status: Status;
  tags: string[];
  macro: string;
  steps: string[];
  reply: (name: string) => string;
}

const first = (name: string) => name.split(' ')[0] ?? name;

export const INTENTS: Intent[] = [
  {
    id: 'atraso',
    label: 'Pedido atrasado',
    keys: ['atras', 'rastre', 'não chegou', 'nao chegou', 'demora', 'prazo', 'entrega'],
    priority: 'high',
    status: 'open',
    tags: ['logística', 'atraso'],
    macro: 'Pedido atrasado: pedir desculpas e acionar a transportadora',
    steps: ['Conferir o código de rastreio', 'Abrir chamado na transportadora', 'Informar novo prazo ao cliente'],
    reply: n =>
      `Olá, ${first(n)}! Sentimos muito pelo atraso. Já estamos verificando o rastreio com a transportadora e voltamos com um novo prazo ainda hoje. Obrigado pela paciência!`
  },
  {
    id: 'defeito',
    label: 'Produto com defeito',
    keys: ['defeito', 'quebr', 'danific', 'não funciona', 'nao funciona', 'estragad'],
    priority: 'high',
    status: 'open',
    tags: ['qualidade', 'troca'],
    macro: 'Defeito: oferecer troca ou reembolso',
    steps: ['Pedir foto do defeito', 'Gerar etiqueta de devolução', 'Enviar produto novo ou reembolsar'],
    reply: n =>
      `Olá, ${first(n)}! Lamentamos que o produto tenha chegado com defeito. Pode nos enviar uma foto? Com ela já geramos a etiqueta de devolução e fazemos a troca ou o reembolso, como preferir.`
  },
  {
    id: 'errado',
    label: 'Produto errado',
    keys: ['errado', 'diferente', 'trocar', 'troca'],
    priority: 'normal',
    status: 'open',
    tags: ['troca'],
    macro: 'Produto errado: iniciar troca',
    steps: ['Confirmar o item recebido', 'Gerar etiqueta de devolução', 'Enviar o item correto'],
    reply: n =>
      `Olá, ${first(n)}! Sentimos pelo engano. Vamos enviar uma etiqueta de devolução e despachar o item correto assim que o produto voltar.`
  },
  {
    id: 'cancelamento',
    label: 'Cancelamento',
    keys: ['cancel', 'desist', 'reembols', 'estorno'],
    priority: 'normal',
    status: 'pending',
    tags: ['financeiro', 'cancelamento'],
    macro: 'Cancelamento: confirmar e estornar',
    steps: ['Verificar se o pedido já foi enviado', 'Cancelar no marketplace', 'Confirmar o estorno'],
    reply: n =>
      `Olá, ${first(n)}! Recebemos o pedido de cancelamento. Vamos confirmar o status do envio e, se for possível cancelar, o estorno é feito no mesmo meio de pagamento.`
  },
  {
    id: 'nota',
    label: 'Nota fiscal',
    keys: ['nota fiscal', 'nf', 'nfe', 'danfe', 'fatura'],
    priority: 'low',
    status: 'pending',
    tags: ['fiscal'],
    macro: 'Nota fiscal: enviar o documento',
    steps: ['Localizar a nota no ERP', 'Enviar o PDF por e-mail'],
    reply: n =>
      `Olá, ${first(n)}! Estamos enviando a nota fiscal do seu pedido por e-mail agora mesmo. Se não chegar em alguns minutos, confira a caixa de spam.`
  }
];

export const GENERIC: Intent = {
  id: 'geral',
  label: 'Dúvida geral',
  keys: [],
  priority: 'normal',
  status: 'open',
  tags: ['atendimento'],
  macro: 'Dúvida geral: responder e acompanhar',
  steps: ['Ler a mensagem com atenção', 'Responder ao cliente'],
  reply: n => `Olá, ${first(n)}! Obrigado pelo contato. Já estamos olhando o seu pedido e retornamos em breve.`
};

export function detectIntent(text: string): { intent: Intent; matched: string[] } {
  const t = text.toLowerCase();
  let best: { intent: Intent; matched: string[] } | null = null;
  for (const intent of INTENTS) {
    const matched = intent.keys.filter(k => t.includes(k));
    if (matched.length && (!best || matched.length > best.matched.length)) best = { intent, matched };
  }
  return best ?? { intent: GENERIC, matched: [] };
}

export const SUGGESTED_TAGS = ['logística', 'atraso', 'qualidade', 'troca', 'financeiro', 'cancelamento', 'fiscal', 'atendimento', 'vip'];

// Chamados de exemplo para popular a fila quando o banco está vazio.
export const DEMO_TICKETS = [
  { source: 'Mercado Livre', customer_name: 'Maria Souza', description: 'Meu pedido está atrasado há 5 dias e o rastreio não atualiza. Preciso saber se vai chegar.' },
  { source: 'Shopee', customer_name: 'João Pereira', description: 'Recebi o produto errado, pedi a cor azul e veio vermelho. Quero trocar.' },
  { source: 'Magalu', customer_name: 'Ana Lima', description: 'Preciso da nota fiscal do pedido para a minha empresa.' },
  { source: 'Mercado Livre', customer_name: 'Carlos Mendes', description: 'O produto chegou com defeito e não liga. Quero devolver.' },
  { source: 'Amazon', customer_name: 'Beatriz Alves', description: 'Quero cancelar a compra, desisti do pedido.' }
];

export const summary = (t: Ticket) => `${t.external_id} · ${t.customer_name}`;
