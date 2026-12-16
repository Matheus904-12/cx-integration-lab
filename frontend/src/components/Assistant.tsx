import { useEffect, useRef, useState } from 'react';
import styled from 'styled-components';
import { Button } from '@zendeskgarden/react-buttons';
import { Input } from '@zendeskgarden/react-forms';
import { Tooltip } from '@zendeskgarden/react-tooltips';
import { XL } from '@zendeskgarden/react-typography';
import { CloseIcon, SendIcon, SparkleIcon } from './icons';
import { FAQ, type Msg } from './faq';

const Wrap = styled.div`
  height: 100%;
  display: flex;
  flex-direction: column;
  background: linear-gradient(180deg, #fff 55%, #f3edfb 100%);
`;
const Head = styled.div`
  display: flex;
  justify-content: flex-end;
  padding: 16px 16px 0;
`;
const Body = styled.div`
  flex: 1;
  overflow-y: auto;
  padding: 0 24px;
  display: flex;
  flex-direction: column;
  justify-content: flex-end;
  gap: 12px;
`;
const Chip = styled.button`
  align-self: flex-start;
  border: 0;
  border-radius: 20px;
  background: #f0f1f2;
  padding: 10px 16px;
  font: inherit;
  cursor: pointer;
  text-align: left;
  &:hover { background: #e4e6e8; }
  &:focus-visible { outline: 2px solid #1f73b7; }
`;
const Bubble = styled.div<{ $me?: boolean }>`
  align-self: ${p => (p.$me ? 'flex-end' : 'flex-start')};
  max-width: 90%;
  padding: 10px 14px;
  border-radius: 16px;
  background: ${p => (p.$me ? '#2f3941' : '#f0f1f2')};
  color: ${p => (p.$me ? '#fff' : 'inherit')};
`;
const Foot = styled.div`
  padding: 16px 24px 20px;
  form { display: flex; gap: 8px; }
  small { display: block; text-align: center; color: #68737d; margin-bottom: 12px; }
`;

export default function Assistant({ onClose, msgs, onAsk }: { onClose: () => void; msgs: Msg[]; onAsk: (q: string) => void }) {
  const [text, setText] = useState('');
  const end = useRef<HTMLDivElement>(null);
  const ask = onAsk;

  useEffect(() => { end.current?.scrollIntoView({ block: 'end' }); }, [msgs]);

  return (
    <Wrap>
      <Head>
        <Tooltip content="Fechar">
          <Button isBasic size="small" onClick={onClose} aria-label="Fechar guia"><Button.StartIcon><CloseIcon /></Button.StartIcon></Button>
        </Tooltip>
      </Head>
      <Body>
        <div style={{ color: '#7b4fc0' }}><SparkleIcon /></div>
        <XL tag="h2" style={{ marginBottom: 4 }}>Como posso ajudar?</XL>
        {msgs.map((m, i) => <Bubble key={i} $me={m.me}>{m.text}</Bubble>)}
        {msgs.length === 0 && FAQ.map(f => <Chip key={f.q} onClick={() => ask(f.q)}>{f.q}</Chip>)}
        <div ref={end} />
      </Body>
      <Foot>
        <small>Guia do projeto com respostas prontas (sem IA).</small>
        <form onSubmit={e => { e.preventDefault(); if (text.trim()) { ask(text.trim()); setText(''); } }}>
          <Input aria-label="Pergunte ao guia" placeholder="Pergunte sobre o projeto" value={text} onChange={e => setText(e.target.value)} />
          <Button isPrimary type="submit" aria-label="Enviar"><Button.StartIcon><SendIcon /></Button.StartIcon></Button>
        </form>
      </Foot>
    </Wrap>
  );
}
