import { useState } from 'react';
import { Button } from '@zendeskgarden/react-buttons';
import { Checkbox, Field, Fieldset, Hint, Input, Label, Message, Textarea } from '@zendeskgarden/react-forms';
import { Tiles } from '@zendeskgarden/react-forms';
import { Icons } from '../icons';
import { Notification, Title as NTitle, useToast } from '@zendeskgarden/react-notifications';
import { Spinner } from '@zendeskgarden/react-loaders';
import { ApiError, createTicket, updateStatus } from '../api';
import { SOURCES } from '../types';
import type { View } from '../components/Shell';

const newId = () => `MLB-${Math.floor(1000 + Math.random() * 9000)}`;

export default function NewTicketPage({ onView, onCreated }: { onView: (v: View) => void; onCreated: () => void }) {
  const { addToast } = useToast();
  const [externalId, setExternalId] = useState(newId());
  const [source, setSource] = useState(SOURCES[0]!);
  const [name, setName] = useState('');
  const [description, setDescription] = useState('');
  const [openNow, setOpenNow] = useState(false);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    setBusy(true);
    setError(null);
    try {
      const t = await createTicket({ external_id: externalId.trim(), source, customer_name: name.trim(), description: description.trim() });
      if (openNow) await updateStatus(t.id, 'open');
      addToast(({ close }) => (
        <Notification type="success">
          <NTitle>Chamado criado</NTitle>
          {t.external_id} foi gravado no PostgreSQL e o log foi enviado ao MongoDB.
          <Notification.Close aria-label="Fechar" onClick={close} />
        </Notification>
      ));
      setExternalId(newId());
      setName('');
      setDescription('');
      onCreated();
      onView('queue');
    } catch (err) {
      setError(err instanceof ApiError ? err.message : 'Erro inesperado');
    } finally {
      setBusy(false);
    }
  };

  return (
    <div style={{ maxWidth: 720 }}>
      <div className="rise">
        <span className="eyebrow">Novo chamado</span>
        <h1 className="display" style={{ fontSize: 'clamp(2rem, 3.4vw, 2.8rem)', margin: '10px 0 8px' }}>Simular um webhook</h1>
        <p style={{ margin: 0, color: 'var(--muted)' }}>
          Envia um chamado como se tivesse chegado de um canal de vendas, via <code>POST /tickets/</code>.
        </p>
      </div>

      <form onSubmit={submit} style={{ display: 'grid', gap: 20, marginTop: 24, background: 'var(--surface)', border: '1px solid var(--line)', borderRadius: 24, padding: 28, boxShadow: 'var(--shadow)' }}>
        <Field>
          <Label>ID do pedido (externo)</Label>
          <Hint>Precisa ser único. Repetir um ID retorna erro 409.</Hint>
          <Input value={externalId} onChange={e => setExternalId(e.target.value)} required maxLength={100} validation={error?.includes('external_id') ? 'error' : undefined} />
          {error?.includes('external_id') && <Message validation="error">{error}</Message>}
        </Field>

        <Fieldset>
          <Fieldset.Legend>Origem</Fieldset.Legend>
          <Tiles value={source} onChange={e => setSource(e.target.value)} name="source" style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(140px, 1fr))', gap: 10, marginTop: 8 }}>
            {SOURCES.map(s => (
              <Tiles.Tile key={s} value={s}>
                <Tiles.Icon><Icons.Globe /></Tiles.Icon>
                <Tiles.Label>{s}</Tiles.Label>
              </Tiles.Tile>
            ))}
          </Tiles>
        </Fieldset>

        <Field>
          <Label>Nome do cliente</Label>
          <Input value={name} onChange={e => setName(e.target.value)} placeholder="Ex.: Maria Souza" required maxLength={200} />
        </Field>

        <Field>
          <Label>Mensagem</Label>
          <Textarea rows={4} value={description} onChange={e => setDescription(e.target.value)} placeholder="Ex.: Meu pedido está atrasado." required maxLength={5000} />
        </Field>

        <Field>
          <Checkbox checked={openNow} onChange={e => setOpenNow(e.target.checked)}>
            <Label isRegular>Abrir o chamado logo após criar</Label>
          </Checkbox>
        </Field>

        {error && !error.includes('external_id') && (
          <Notification type="error"><NTitle>Não foi possível criar</NTitle>{error}</Notification>
        )}

        <div style={{ display: 'flex', gap: 8 }}>
          <Button isPrimary type="submit" disabled={busy} style={{ borderRadius: 12 }}>
            {busy ? <Spinner size="16" color="white" /> : 'Enviar chamado'}
          </Button>
          <Button type="button" onClick={() => onView('queue')}>Cancelar</Button>
        </div>
      </form>
    </div>
  );
}
