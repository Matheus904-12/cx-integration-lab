import { Accordion } from '@zendeskgarden/react-accordions';
import { Blockquote, Code, Kbd, LG, MD, UnorderedList, XL } from '@zendeskgarden/react-typography';
import { Anchor } from '@zendeskgarden/react-buttons';

const API = import.meta.env.VITE_API_URL || 'http://127.0.0.1:8000';

export default function AboutPage() {
  return (
    <div style={{ maxWidth: 760 }}>
      <XL tag="h1" style={{ marginBottom: 8 }}>Sobre o projeto</XL>
      <Blockquote>
        Um laboratório full stack que simula um canal de atendimento (CX): recebe chamados de marketplaces,
        grava em dois bancos e mostra tudo numa interface no padrão do Zendesk Garden.
      </Blockquote>

      <Accordion level={3} isCollapsible defaultExpandedSections={[0]} style={{ marginTop: 24 }}>
        <Accordion.Section>
          <Accordion.Header><Accordion.Label>Arquitetura</Accordion.Label></Accordion.Header>
          <Accordion.Panel>
            <MD>Fluxo de um chamado:</MD>
            <UnorderedList>
              <UnorderedList.Item>O marketplace (ou este painel) envia <Code>POST /tickets/</Code>.</UnorderedList.Item>
              <UnorderedList.Item>A API valida o corpo com Pydantic e grava o log bruto no <b>MongoDB</b> (auditoria).</UnorderedList.Item>
              <UnorderedList.Item>O chamado estruturado é salvo no <b>PostgreSQL</b>.</UnorderedList.Item>
              <UnorderedList.Item>O front lista, filtra e altera o status via <Code>GET</Code> e <Code>PATCH</Code>.</UnorderedList.Item>
            </UnorderedList>
          </Accordion.Panel>
        </Accordion.Section>
        <Accordion.Section>
          <Accordion.Header><Accordion.Label>Stack</Accordion.Label></Accordion.Header>
          <Accordion.Panel>
            <UnorderedList>
              <UnorderedList.Item><b>API:</b> FastAPI, SQLAlchemy, PyMongo, Pydantic, Gunicorn.</UnorderedList.Item>
              <UnorderedList.Item><b>Front:</b> React 18, Vite, TypeScript e Zendesk Garden.</UnorderedList.Item>
              <UnorderedList.Item><b>Dados:</b> PostgreSQL (Neon) e MongoDB (Atlas).</UnorderedList.Item>
              <UnorderedList.Item><b>Qualidade:</b> testes com pytest e CI no GitHub Actions.</UnorderedList.Item>
            </UnorderedList>
          </Accordion.Panel>
        </Accordion.Section>
        <Accordion.Section>
          <Accordion.Header><Accordion.Label>Atalhos e API</Accordion.Label></Accordion.Header>
          <Accordion.Panel>
            <MD>Use <Kbd>Tab</Kbd> e <Kbd>Enter</Kbd> para navegar; a busca do topo abre a fila filtrada.</MD>
            <LG style={{ marginTop: 12 }}>Documentação interativa</LG>
            <Anchor href={`${API}/docs`} target="_blank" rel="noopener noreferrer" isExternal>Abrir Swagger da API</Anchor>
          </Accordion.Panel>
        </Accordion.Section>
      </Accordion>
    </div>
  );
}
