import { Accordion } from '@zendeskgarden/react-accordions';
import { Anchor } from '@zendeskgarden/react-buttons';
import { Tag } from '@zendeskgarden/react-tags';
import { Code, Kbd, MD, UnorderedList } from '@zendeskgarden/react-typography';
import FlowDiagram from '../components/FlowDiagram';
import { Icons } from '../icons';

const API = import.meta.env.VITE_API_URL || 'http://127.0.0.1:8000';
const STACK: [string, string][] = [['FastAPI', 'blue'], ['SQLAlchemy', 'blue'], ['PostgreSQL', 'green'], ['MongoDB', 'green'], ['React 18', 'azure'], ['TypeScript', 'azure'], ['Zendesk Garden', 'yellow'], ['pytest + CI', 'grey']];

export default function AboutPage() {
  return (
    <div style={{ maxWidth: 900 }}>
      <div className="rise">
        <span className="eyebrow">Sobre o projeto</span>
        <h1 className="display" style={{ fontSize: 'clamp(2rem, 3.4vw, 2.8rem)', margin: '10px 0 12px' }}>Um laboratório de atendimento, ponta a ponta.</h1>
        <MD style={{ color: 'var(--muted)', maxWidth: 640 }}>
          Recebe chamados de marketplaces, grava em dois bancos e entrega uma fila pronta para o time de CX,
          numa interface no padrão do Zendesk Garden. O bot de triagem é uma demonstração por regras, sem IA.
        </MD>
        <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap', marginTop: 16 }}>
          {STACK.map(([n, h]) => <Tag key={n} hue={h} isPill><span>{n}</span></Tag>)}
        </div>
      </div>

      <div style={{ margin: '28px 0', background: 'var(--navy)', borderRadius: 24, padding: 20 }}>
        <FlowDiagram />
      </div>

      <div style={{ background: 'var(--surface)', border: '1px solid var(--line)', borderRadius: 24, padding: '8px 22px 14px', boxShadow: 'var(--shadow)' }}>
        <Accordion level={3} isCollapsible defaultExpandedSections={[0]}>
          <Accordion.Section>
            <Accordion.Header><Accordion.Label>Arquitetura</Accordion.Label></Accordion.Header>
            <Accordion.Panel>
              <UnorderedList>
                <UnorderedList.Item>O marketplace (ou este painel) envia <Code>POST /tickets/</Code>.</UnorderedList.Item>
                <UnorderedList.Item>A API valida com Pydantic e grava o log bruto no <b>MongoDB</b>.</UnorderedList.Item>
                <UnorderedList.Item>O chamado estruturado é salvo no <b>PostgreSQL</b>.</UnorderedList.Item>
                <UnorderedList.Item>O front lista, filtra e altera o status via <Code>GET</Code> e <Code>PATCH</Code>.</UnorderedList.Item>
              </UnorderedList>
            </Accordion.Panel>
          </Accordion.Section>
          <Accordion.Section>
            <Accordion.Header><Accordion.Label>O que é real e o que é demonstração</Accordion.Label></Accordion.Header>
            <Accordion.Panel>
              <UnorderedList>
                <UnorderedList.Item><b>Real:</b> criar chamados, listar e mudar o status (salvo na API).</UnorderedList.Item>
                <UnorderedList.Item><b>Demonstração:</b> conversa, prioridade, responsável, tags e bot ficam só no navegador.</UnorderedList.Item>
              </UnorderedList>
            </Accordion.Panel>
          </Accordion.Section>
          <Accordion.Section>
            <Accordion.Header><Accordion.Label>Atalhos e API</Accordion.Label></Accordion.Header>
            <Accordion.Panel>
              <MD>Atalhos: <Kbd>/</Kbd> busca, <Kbd>?</Kbd> ajuda, <Kbd>g</Kbd> e depois <Kbd>h</Kbd>, <Kbd>w</Kbd>, <Kbd>f</Kbd> ou <Kbd>n</Kbd>.</MD>
              <div style={{ marginTop: 10, display: 'flex', alignItems: 'center', gap: 6 }}>
                <Icons.Link width={16} height={16} />
                <Anchor href={`${API}/docs`} target="_blank" rel="noopener noreferrer" isExternal>Abrir Swagger da API</Anchor>
              </div>
            </Accordion.Panel>
          </Accordion.Section>
        </Accordion>
      </div>
    </div>
  );
}
