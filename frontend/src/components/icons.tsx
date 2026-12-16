import type { SVGProps } from 'react';

const base = { width: 16, height: 16, viewBox: '0 0 16 16', fill: 'none', stroke: 'currentColor', strokeLinecap: 'round', strokeLinejoin: 'round' } as const;

export const InboxIcon = (p: SVGProps<SVGSVGElement>) => (
  <svg {...base} aria-hidden="true" {...p}><path d="M1.5 9.5l2-6h9l2 6v4h-13z" /><path d="M1.5 9.5h4l1 2h3l1-2h4" /></svg>
);
export const PlusIcon = (p: SVGProps<SVGSVGElement>) => (
  <svg {...base} aria-hidden="true" {...p}><path d="M8 2.5v11M2.5 8h11" /></svg>
);
export const InfoIcon = (p: SVGProps<SVGSVGElement>) => (
  <svg {...base} aria-hidden="true" {...p}><circle cx="8" cy="8" r="6.5" /><path d="M8 7v4M8 4.8v.2" /></svg>
);
export const RefreshIcon = (p: SVGProps<SVGSVGElement>) => (
  <svg {...base} aria-hidden="true" {...p}><path d="M13.5 8a5.5 5.5 0 11-1.6-3.9M13.5 2.5v3h-3" /></svg>
);
export const MoreIcon = (p: SVGProps<SVGSVGElement>) => (
  <svg {...base} fill="currentColor" stroke="none" aria-hidden="true" {...p}><circle cx="3" cy="8" r="1.3" /><circle cx="8" cy="8" r="1.3" /><circle cx="13" cy="8" r="1.3" /></svg>
);
export const LogoIcon = (p: SVGProps<SVGSVGElement>) => (
  <svg width="26" height="26" viewBox="0 0 26 26" aria-hidden="true" {...p}><rect width="26" height="26" rx="6" fill="currentColor" /><path d="M7 13.5l4 4 8-9" stroke="#fff" strokeWidth="2.4" fill="none" strokeLinecap="round" strokeLinejoin="round" /></svg>
);

export const HomeIcon = (p: SVGProps<SVGSVGElement>) => (
  <svg width="20" height="20" viewBox="0 0 20 20" fill="currentColor" aria-hidden="true" {...p}><path d="M10 2.2l8 6.6V18a.8.8 0 01-.8.8h-4.4v-5.6H7.2v5.6H2.8A.8.8 0 012 18V8.8z" /></svg>
);
export const QueueNavIcon = (p: SVGProps<SVGSVGElement>) => (
  <svg width="20" height="20" viewBox="0 0 20 20" fill="currentColor" aria-hidden="true" {...p}><path d="M3 4h14a1 1 0 011 1v7a1 1 0 01-1 1h-3.5l-1.5 2.5h-4L7.5 13H3a1 1 0 01-1-1V5a1 1 0 011-1zm1.5 2v1.5h11V6zm0 3v1.5h11V9z" /></svg>
);
export const NewNavIcon = (p: SVGProps<SVGSVGElement>) => (
  <svg width="20" height="20" viewBox="0 0 20 20" fill="currentColor" aria-hidden="true" {...p}><path d="M3 2h14a1 1 0 011 1v14a1 1 0 01-1 1H3a1 1 0 01-1-1V3a1 1 0 011-1zm6 4v3H6v2h3v3h2v-3h3V9h-3V6z" /></svg>
);
export const BookNavIcon = (p: SVGProps<SVGSVGElement>) => (
  <svg width="20" height="20" viewBox="0 0 20 20" fill="currentColor" aria-hidden="true" {...p}><path d="M4 2h11a1 1 0 011 1v12H5.5a1 1 0 000 2H16v1a1 1 0 01-1 1H4a2 2 0 01-2-2V4a2 2 0 012-2zm1 3v1.5h8V5z" /></svg>
);
export const SearchIcon = (p: SVGProps<SVGSVGElement>) => (
  <svg {...base} aria-hidden="true" {...p}><circle cx="6.5" cy="6.5" r="4.5" /><path d="M10 10l4.5 4.5" /></svg>
);
export const SparkleIcon = (p: SVGProps<SVGSVGElement>) => (
  <svg width="18" height="18" viewBox="0 0 18 18" fill="currentColor" aria-hidden="true" {...p}><path d="M9 1l1.8 5.2L16 8l-5.2 1.8L9 15l-1.8-5.2L2 8l5.2-1.8z" /></svg>
);
export const CloseIcon = (p: SVGProps<SVGSVGElement>) => (
  <svg {...base} aria-hidden="true" {...p}><path d="M3 3l10 10M13 3L3 13" /></svg>
);
export const SendIcon = (p: SVGProps<SVGSVGElement>) => (
  <svg width="16" height="16" viewBox="0 0 16 16" fill="currentColor" aria-hidden="true" {...p}><path d="M1 1.5l14 6.5-14 6.5 1.8-6.5z" /></svg>
);
export const ChevronIcon = (p: SVGProps<SVGSVGElement>) => (
  <svg {...base} aria-hidden="true" {...p}><path d="M3.5 6l4.5 4.5L12.5 6" /></svg>
);
