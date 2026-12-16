import { Modal } from '@zendeskgarden/react-modals';
import { Button } from '@zendeskgarden/react-buttons';
import { Field, Label, Select } from '@zendeskgarden/react-forms';
import { Accordion, Stepper } from '@zendeskgarden/react-accordions';
import { Tag } from '@zendeskgarden/react-tags';
import { Avatar } from '@zendeskgarden/react-avatars';
import { CodeBlock, Code, MD, SM } from '@zendeskgarden/react-typography';
import { Grid } from '@zendeskgarden/react-grid';
import { STATUSES, statusInfo, type Status, type Ticket } from '../types';

interface Props {
  ticket: Ticket;
  onClose: () => void;
  onStatus: (ticket: Ticket, status: Status) => void;
}

const initials = (name: string) =>
  name.split(' ').filter(Boolean).slice(0, 2).map(p => p[0]!.toUpperCase()).join('');

export default function TicketModal({ ticket, onClose, onStatus }: Props) {
  const current = STATUSES.findIndex(s => s.value === ticket.status);
  const info = statusInfo(ticket.status);

  return (
    <Modal onClose={onClose}>
      <Modal.Header>Chamado {ticket.external_id}</Modal.Header>
      <Modal.Body>
        <Grid>
          <Grid.Row alignItems="center" style={{ marginBottom: 16 }}>
            <Grid.Col size="auto">
              <Avatar size="medium" backgroundColor="#1f73b7" foregroundColor="#fff" surfaceColor="#fff">
                <Avatar.Text>{initials(ticket.customer_name)}</Avatar.Text>
              </Avatar>
            </Grid.Col>
            <Grid.Col>
              <MD isBold>{ticket.customer_name}</MD>
              <SM>
                <Tag hue="grey" size="small"><span>{ticket.source}</span></Tag>{' '}
                <Tag hue={info.hue} size="small"><span>{info.label}</span></Tag>
              </SM>
            </Grid.Col>
          </Grid.Row>
        </Grid>

        <Stepper activeIndex={current} isHorizontal style={{ marginBottom: 24 }}>
          {STATUSES.map(s => (
            <Stepper.Step key={s.value}>
              <Stepper.Label>{s.label}</Stepper.Label>
            </Stepper.Step>
          ))}
        </Stepper>

        <MD isBold>Mensagem</MD>
        <p style={{ marginTop: 4, whiteSpace: 'pre-wrap' }}>{ticket.description}</p>

        <Field style={{ marginTop: 16 }}>
          <Label>Alterar status</Label>
          <Select value={ticket.status} onChange={e => onStatus(ticket, e.target.value as Status)}>
            {STATUSES.map(s => (
              <option key={s.value} value={s.value}>{s.label}</option>
            ))}
          </Select>
        </Field>

        <Accordion level={3} isCollapsible style={{ marginTop: 20 }}>
          <Accordion.Section>
            <Accordion.Header>
              <Accordion.Label>Detalhes técnicos</Accordion.Label>
            </Accordion.Header>
            <Accordion.Panel>
              <p style={{ marginTop: 0 }}>
                Cada chamado é gravado no <Code>PostgreSQL</Code> e o payload bruto vai para o{' '}
                <Code>MongoDB</Code> (auditoria).
              </p>
              <CodeBlock language="json" size="small">
                {JSON.stringify(ticket, null, 2)}
              </CodeBlock>
            </Accordion.Panel>
          </Accordion.Section>
        </Accordion>
      </Modal.Body>
      <Modal.Footer>
        <Modal.FooterItem>
          <Button onClick={onClose}>Fechar</Button>
        </Modal.FooterItem>
      </Modal.Footer>
      <Modal.Close aria-label="Fechar" />
    </Modal>
  );
}
