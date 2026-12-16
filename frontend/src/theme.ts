import { DEFAULT_THEME } from '@zendeskgarden/react-theming';

// Identidade visual da Gênese aplicada sobre o Zendesk Garden.
export const tokens = {
  paper: '#f5f7fd',
  surface: '#ffffff',
  sand: '#e9eefb',
  line: '#dde2f1',
  navy: '#0e152f',
  navy2: '#1b2552',
  text: '#1a2036',
  muted: '#50597a',
  indigo: '#3b4dff',
  indigoInk: '#2438d6',
  periwinkle: '#8a99ff',
  lime: '#c9f24d'
};

export const FONT = `"Geist", ui-sans-serif, system-ui, -apple-system, "Segoe UI", Roboto, Arial, sans-serif`;

export const theme = {
  ...DEFAULT_THEME,
  colors: { ...DEFAULT_THEME.colors, primaryHue: tokens.indigo },
  fonts: { ...DEFAULT_THEME.fonts, system: FONT },
  borderRadii: { ...DEFAULT_THEME.borderRadii, sm: '8px', md: '12px' }
} as typeof DEFAULT_THEME;
