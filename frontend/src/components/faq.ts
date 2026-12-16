// Respostas prontas sobre o projeto. Não é IA: é um guia com perguntas frequentes.
export const FAQ: { q: string; keys: string[]; a: string }[] = [
  {
    q: 'Como o webhook chega?',
    keys: ['webhook', 'chega', 'post', 'receber'],
    a: 'O marketplace (Mercado Livre, Shopee, Magalu…) envia um POST /tickets/. A API valida o corpo, grava o chamado no PostgreSQL e guarda o payload bruto no MongoDB. Use "Novo chamado" para simular.'
  },
  {
    q: 'Onde ficam os logs?',
    keys: ['log', 'mongo', 'auditoria', 'audit'],
    a: 'Cada requisição recebida é gravada no MongoDB (coleção integration_logs) com data e hora, para auditoria. Se o Mongo estiver fora, o chamado ainda é criado no PostgreSQL.'
  },
  {
    q: 'Que componentes do Garden são usados?',
    keys: ['garden', 'componente', 'zendesk', 'design'],
    a: 'Botões, formulários (checkbox, radio, toggle, select), dropdowns (combobox e menu), tabelas, abas, modal, tooltip, tags, avatares, paginação, breadcrumb, accordion, stepper, toasts, alertas, skeleton, progress, grid e tipografia.'
  },
  {
    q: 'Como altero o status de um chamado?',
    keys: ['status', 'resolver', 'alterar', 'mudar'],
    a: 'Na fila, use o menu ⋯ da linha, abra o chamado ou marque vários checkboxes e use as ações em massa. A API expõe PATCH /tickets/{id}.'
  }
];


export interface Msg { me?: boolean; text: string }

/** Devolve a pergunta e a resposta pronta como duas mensagens. */
export function answer(question: string): Msg[] {
  const q = question.toLowerCase();
  const hit = FAQ.find(f => f.q === question) ?? FAQ.find(f => f.keys.some(k => q.includes(k)));
  return [
    { me: true, text: question },
    { text: hit ? hit.a : 'Ainda não tenho uma resposta pronta para isso. Veja a página "Sobre o projeto" ou a documentação da API em /docs.' }
  ];
}

