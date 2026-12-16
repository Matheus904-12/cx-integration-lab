// Diagrama no estilo do site da Gênese: o que o Hub lê → o que ele entrega.
const LEFT = ['Mercado Livre', 'Shopee', 'Magalu', 'Amazon'];
const RIGHT = [
  { t: 'PostgreSQL', hot: false },
  { t: 'MongoDB', hot: false },
  { t: 'Fila de atendimento', hot: true }
];

export default function FlowDiagram() {
  const ly = (i: number) => 74 + i * 56;
  const ry = (i: number) => 102 + i * 66;
  return (
    <svg viewBox="0 0 600 340" role="img" aria-label="Marketplaces enviam chamados ao Hub, que grava no PostgreSQL, no MongoDB e na fila de atendimento" style={{ width: '100%', height: 'auto', display: 'block' }}>
      <defs>
        <radialGradient id="orb" cx="40%" cy="35%" r="70%">
          <stop offset="0" stopColor="#8a99ff" />
          <stop offset="1" stopColor="#3b4dff" />
        </radialGradient>
      </defs>
      <text x="24" y="40" style={{ font: '700 11px Geist, sans-serif', letterSpacing: '.16em', fill: '#8a99ff' }}>O QUE O HUB LÊ</text>
      <text x="576" y="40" textAnchor="end" style={{ font: '700 11px Geist, sans-serif', letterSpacing: '.16em', fill: '#8a99ff' }}>O QUE ELE ENTREGA</text>
      {[0, 1, 2, 3].map(i => (
        <path key={`l${i}`} d={`M 168 ${ly(i) + 18} C 230 ${ly(i) + 18}, 240 170, 270 170`} fill="none" stroke="#8a99ff" strokeOpacity=".55" strokeWidth="1.5" strokeDasharray="4 5" />
      ))}
      {[0, 1, 2].map(i => (
        <path key={`r${i}`} d={`M 330 170 C 360 170, 370 ${ry(i) + 18}, 432 ${ry(i) + 18}`} fill="none" stroke="#8a99ff" strokeOpacity=".55" strokeWidth="1.5" strokeDasharray="4 5" />
      ))}
      <circle cx="300" cy="170" r="64" fill="none" stroke="#8a99ff" strokeOpacity=".25" />
      <circle cx="300" cy="170" r="46" fill="none" stroke="#8a99ff" strokeOpacity=".4" strokeDasharray="3 5" />
      <circle cx="300" cy="170" r="32" fill="url(#orb)" />
      <text x="300" y="175" textAnchor="middle" style={{ font: '600 13px Geist, sans-serif', fill: '#fff' }}>Hub</text>
      {LEFT.map((t, i) => (
        <g key={t}>
          <rect x="24" y={ly(i)} width="144" height="36" rx="10" fill="#fff" />
          <text x="40" y={ly(i) + 23} style={{ font: '600 13px Geist, sans-serif', fill: '#0e152f' }}>{t}</text>
        </g>
      ))}
      {RIGHT.map((n, i) => (
        <g key={n.t}>
          <rect x="432" y={ry(i)} width="144" height="36" rx="10" fill={n.hot ? '#c9f24d' : '#fff'} />
          <text x="448" y={ry(i) + 23} style={{ font: '600 13px Geist, sans-serif', fill: '#0e152f' }}>{n.t}</text>
        </g>
      ))}
    </svg>
  );
}
