export interface CupSize {
  ml: number;
  /** altura do copo no preview (unidades do SVG) */
  h: number;
  /** largura da boca do copo no preview */
  wTop: number;
}

// Proporções tiradas da arte dos tamanhos (200ml até 1000ml)
export const CUP_SIZES: CupSize[] = [
  { ml: 200, h: 175, wTop: 150 },
  { ml: 330, h: 210, wTop: 162 },
  { ml: 440, h: 238, wTop: 174 },
  { ml: 550, h: 262, wTop: 188 },
  { ml: 770, h: 300, wTop: 206 },
  { ml: 1000, h: 338, wTop: 240 },
];

export type Finish = 'cristal' | 'fosco' | 'fume' | 'colorido';

export const FINISHES: { id: Finish; label: string; hint: string }[] = [
  { id: 'cristal', label: 'Cristal', hint: 'Transparente' },
  { id: 'fosco', label: 'Fosco', hint: 'Leitoso' },
  { id: 'fume', label: 'Fumê', hint: 'Esfumaçado' },
  { id: 'colorido', label: 'Colorido', hint: 'Translúcido' },
];

export interface Swatch {
  name: string;
  hex: string;
}

export const TINT_COLORS: Swatch[] = [
  { name: 'Azul', hex: '#1E88E5' },
  { name: 'Azul claro', hex: '#4FC3F7' },
  { name: 'Verde', hex: '#2E9E55' },
  { name: 'Amarelo', hex: '#FFD21F' },
  { name: 'Laranja', hex: '#FF8A1F' },
  { name: 'Vermelho', hex: '#E53935' },
  { name: 'Rosa', hex: '#F06292' },
  { name: 'Roxo', hex: '#8E4DD0' },
];

export const RIM_COLORS: Swatch[] = [
  { name: 'Branco', hex: '#FFFFFF' },
  { name: 'Preto', hex: '#1B1B1F' },
  { name: 'Azul royal', hex: '#0B3FA8' },
  { name: 'Azul claro', hex: '#00AEEF' },
  { name: 'Verde', hex: '#1F9D4C' },
  { name: 'Amarelo', hex: '#FFC800' },
  { name: 'Laranja', hex: '#FF7A00' },
  { name: 'Vermelho', hex: '#D81E2A' },
  { name: 'Rosa', hex: '#EC407A' },
  { name: 'Roxo', hex: '#7B3FC4' },
  { name: 'Dourado', hex: '#C9A227' },
];

export const INK_COLORS: Swatch[] = [
  { name: 'Preto', hex: '#111111' },
  { name: 'Branco', hex: '#FFFFFF' },
  { name: 'Azul royal', hex: '#0B3FA8' },
  { name: 'Vermelho', hex: '#D81E2A' },
  { name: 'Verde', hex: '#1F9D4C' },
  { name: 'Amarelo', hex: '#FFC800' },
  { name: 'Laranja', hex: '#FF7A00' },
  { name: 'Dourado', hex: '#C9A227' },
];

export type Backdrop = 'claro' | 'escuro' | 'azul';

export const BACKDROPS: { id: Backdrop; label: string; from: string; to: string }[] = [
  { id: 'claro', label: 'Fundo claro', from: '#F4F7FB', to: '#DCE6F2' },
  { id: 'escuro', label: 'Fundo escuro', from: '#1D2A3D', to: '#0B1F35' },
  { id: 'azul', label: 'Fundo azul', from: '#1C74D9', to: '#0A3A8C' },
];

export interface FontOption {
  id: string;
  label: string;
  family: string;
  weight: number;
}

export const FONTS: FontOption[] = [
  { id: 'anton', label: 'Forte', family: 'Anton', weight: 400 },
  { id: 'marker', label: 'Marcador', family: 'Permanent Marker', weight: 400 },
  { id: 'bebas', label: 'Fina', family: 'Bebas Neue', weight: 400 },
  { id: 'pacifico', label: 'Cursiva', family: 'Pacifico', weight: 400 },
];

export interface PhrasePreset {
  id: string;
  lines: string[];
  font: string; // FontOption.id
}

// Frases do modelo "Frases para Copos"
export const PHRASE_PRESETS: PhrasePreset[] = [
  { id: 'jack', lines: ['TOMA', 'JACK', 'TOMA'], font: 'anton' },
  { id: 'noite', lines: ['Mais uma noite aí', 'na conta da loucura'], font: 'marker' },
  { id: 'ruim', lines: ['VAI DAR RUIM?', 'Só depois da próxima.'], font: 'anton' },
  { id: 'viver', lines: ['VIVER', 'É DIFERENTE DE', 'ESTAR VIVO'], font: 'anton' },
  { id: 'juizo', lines: ['Um dia a gente', 'TOMA JUÍZO', 'mas esse dia', 'não precisa ser hoje'], font: 'marker' },
  { id: 'nasa1', lines: ['Avisa a NASA', 'que hoje decola', 'é nós!'], font: 'marker' },
  { id: 'nasa2', lines: ['Alô NASA,', 'hoje quem decola', 'é nóisss'], font: 'marker' },
  { id: 'termometro', lines: ['Tá só começando', 'Esquentando', 'Tô louco', 'PT', 'Chama o SAMU', 'Enche novamente'], font: 'bebas' },
  { id: 'leve', lines: ['NUNCA', 'É DE', 'LEVE'], font: 'anton' },
  { id: 'final', lines: ['O único final feliz', 'que eu conheço...', 'é o final de semana'], font: 'marker' },
];

export const QUANTITY_PRESETS = [100, 500, 1000];

export const WHATSAPP_NUMBER = '554898318911';
