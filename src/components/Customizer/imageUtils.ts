/**
 * Utilitários de imagem do personalizador:
 * - carregar arquivo e reduzir
 * - remover fundo branco (flood fill a partir das bordas + suavização)
 * - recortar margens transparentes
 * - pintar a estampa de uma cor só
 * - transformar texto em imagem
 * - exportar o SVG do copo como PNG
 */

export const MAX_DIM = 900;
export const ACCEPTED_TYPES = ['image/png', 'image/jpeg', 'image/webp', 'image/svg+xml'];
export const MAX_FILE_MB = 10;

export const loadImage = (src: string): Promise<HTMLImageElement> =>
  new Promise((resolve, reject) => {
    const img = new Image();
    img.onload = () => resolve(img);
    img.onerror = () => reject(new Error('Não foi possível ler a imagem.'));
    img.src = src;
  });

const readAsDataURL = (file: File): Promise<string> =>
  new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => resolve(String(reader.result));
    reader.onerror = () => reject(new Error('Não foi possível ler o arquivo.'));
    reader.readAsDataURL(file);
  });

export const createCanvas = (w: number, h: number) => {
  const canvas = document.createElement('canvas');
  canvas.width = Math.max(1, Math.round(w));
  canvas.height = Math.max(1, Math.round(h));
  return canvas;
};

export const fileToCanvas = async (file: File): Promise<HTMLCanvasElement> => {
  const dataUrl = await readAsDataURL(file);
  const img = await loadImage(dataUrl);
  // SVGs sem tamanho definido podem vir com 0x0
  const naturalW = img.naturalWidth || 800;
  const naturalH = img.naturalHeight || 800;
  const ratio = Math.min(1, MAX_DIM / Math.max(naturalW, naturalH));
  const canvas = createCanvas(naturalW * ratio, naturalH * ratio);
  const ctx = canvas.getContext('2d');
  if (!ctx) throw new Error('Seu navegador não suporta esta função.');
  ctx.drawImage(img, 0, 0, canvas.width, canvas.height);
  return canvas;
};

export const cloneCanvas = (src: HTMLCanvasElement) => {
  const copy = createCanvas(src.width, src.height);
  copy.getContext('2d')!.drawImage(src, 0, 0);
  return copy;
};

/** Verdadeiro se a imagem já tem áreas transparentes (PNG com fundo vazado). */
export const hasTransparency = (canvas: HTMLCanvasElement): boolean => {
  const ctx = canvas.getContext('2d')!;
  const { data } = ctx.getImageData(0, 0, canvas.width, canvas.height);
  let transparent = 0;
  const total = data.length / 4;
  for (let i = 3; i < data.length; i += 4) {
    if (data[i] < 245) transparent++;
  }
  return transparent / total > 0.01;
};

/**
 * Remove o branco do fundo.
 * - tolerance: quanto "quase branco" ainda conta como fundo (0 a 90)
 * - removeInner: se true, remove também o branco que não toca a borda (miolo de letras, por exemplo)
 */
export const removeWhiteBackground = (
  source: HTMLCanvasElement,
  tolerance: number,
  removeInner: boolean
): { canvas: HTMLCanvasElement; removedRatio: number } => {
  const canvas = cloneCanvas(source);
  const ctx = canvas.getContext('2d')!;
  const { width: w, height: h } = canvas;
  const img = ctx.getImageData(0, 0, w, h);
  const d = img.data;
  const total = w * h;
  const limit = 255 - tolerance;

  const isBgLike = (p: number) => {
    const i = p * 4;
    if (d[i + 3] < 10) return true;
    return d[i] >= limit && d[i + 1] >= limit && d[i + 2] >= limit;
  };

  const removed = new Uint8Array(total);

  if (removeInner) {
    for (let p = 0; p < total; p++) if (isBgLike(p)) removed[p] = 1;
  } else {
    const stack = new Int32Array(total);
    let sp = 0;
    const push = (p: number) => {
      if (!removed[p] && isBgLike(p)) {
        removed[p] = 1;
        stack[sp++] = p;
      }
    };
    for (let x = 0; x < w; x++) {
      push(x);
      push((h - 1) * w + x);
    }
    for (let y = 0; y < h; y++) {
      push(y * w);
      push(y * w + (w - 1));
    }
    while (sp > 0) {
      const p = stack[--sp];
      const x = p % w;
      const y = (p - x) / w;
      if (x > 0) push(p - 1);
      if (x < w - 1) push(p + 1);
      if (y > 0) push(p - w);
      if (y < h - 1) push(p + w);
    }
  }

  // Faixa de borda (2px) ao redor da área removida: tira o "halo" branco do anti-aliasing
  let fringe = new Uint8Array(total);
  for (let pass = 0; pass < 2; pass++) {
    const next = new Uint8Array(fringe);
    for (let y = 0; y < h; y++) {
      for (let x = 0; x < w; x++) {
        const p = y * w + x;
        if (removed[p]) continue;
        const touches =
          (x > 0 && (removed[p - 1] || fringe[p - 1])) ||
          (x < w - 1 && (removed[p + 1] || fringe[p + 1])) ||
          (y > 0 && (removed[p - w] || fringe[p - w])) ||
          (y < h - 1 && (removed[p + w] || fringe[p + w]));
        if (touches) next[p] = 1;
      }
    }
    fringe = next;
  }

  let removedCount = 0;
  for (let p = 0; p < total; p++) {
    const i = p * 4;
    if (removed[p]) {
      d[i + 3] = 0;
      removedCount++;
    } else if (fringe[p]) {
      const minC = Math.min(d[i], d[i + 1], d[i + 2]);
      const a = (255 - minC) / 255;
      if (a < 0.04) {
        d[i + 3] = 0;
      } else if (a < 1) {
        // recupera a cor original sem o branco misturado
        for (let c = 0; c < 3; c++) {
          const v = (d[i + c] - 255 * (1 - a)) / a;
          d[i + c] = Math.max(0, Math.min(255, v));
        }
        d[i + 3] = Math.round(d[i + 3] * Math.min(1, a * 1.15));
      }
    }
  }

  ctx.putImageData(img, 0, 0);
  return { canvas, removedRatio: removedCount / total };
};

/** Corta as margens transparentes para a logo ficar centralizada de verdade. */
export const trimTransparent = (source: HTMLCanvasElement): HTMLCanvasElement => {
  const ctx = source.getContext('2d')!;
  const { width: w, height: h } = source;
  const { data } = ctx.getImageData(0, 0, w, h);
  let minX = w;
  let minY = h;
  let maxX = -1;
  let maxY = -1;
  for (let y = 0; y < h; y++) {
    for (let x = 0; x < w; x++) {
      if (data[(y * w + x) * 4 + 3] > 12) {
        if (x < minX) minX = x;
        if (x > maxX) maxX = x;
        if (y < minY) minY = y;
        if (y > maxY) maxY = y;
      }
    }
  }
  if (maxX < 0) return source;
  const pad = 2;
  minX = Math.max(0, minX - pad);
  minY = Math.max(0, minY - pad);
  maxX = Math.min(w - 1, maxX + pad);
  maxY = Math.min(h - 1, maxY + pad);
  const out = createCanvas(maxX - minX + 1, maxY - minY + 1);
  out.getContext('2d')!.drawImage(source, minX, minY, out.width, out.height, 0, 0, out.width, out.height);
  return out;
};

/** Pinta toda a estampa de uma cor só, mantendo o formato (impressão em 1 cor). */
export const recolor = (source: HTMLCanvasElement, color: string): HTMLCanvasElement => {
  const out = cloneCanvas(source);
  const ctx = out.getContext('2d')!;
  ctx.globalCompositeOperation = 'source-in';
  ctx.fillStyle = color;
  ctx.fillRect(0, 0, out.width, out.height);
  return out;
};

export const ensureFont = async (family: string, weight = 400) => {
  try {
    if (document.fonts && document.fonts.load) {
      await document.fonts.load(`${weight} 100px "${family}"`);
    }
  } catch {
    /* segue com a fonte reserva */
  }
};

/** Transforma linhas de texto em imagem (para entrar no copo igual a uma logo). */
export const textToCanvas = (
  lines: string[],
  family: string,
  weight: number,
  color: string
): HTMLCanvasElement => {
  const clean = lines.map(l => l.trim()).filter(Boolean);
  const fontSize = 140;
  const lineHeight = fontSize * 1.08;
  const font = `${weight} ${fontSize}px "${family}", Impact, "Arial Black", sans-serif`;

  const probe = createCanvas(10, 10).getContext('2d')!;
  probe.font = font;
  const widths = clean.map(l => probe.measureText(l).width);
  const pad = 20;
  const w = Math.ceil(Math.max(1, ...widths) + pad * 2);
  const h = Math.ceil(Math.max(1, clean.length) * lineHeight + pad * 2);

  const canvas = createCanvas(w, h);
  const ctx = canvas.getContext('2d')!;
  ctx.font = font;
  ctx.fillStyle = color;
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  clean.forEach((line, i) => {
    ctx.fillText(line, w / 2, pad + lineHeight * i + lineHeight / 2);
  });
  return trimTransparent(canvas);
};

/** Converte o SVG do copo em PNG (sem os elementos de interface marcados com data-ui). */
export const svgToPngDataUrl = async (svg: SVGSVGElement, scale = 2): Promise<string> => {
  const clone = svg.cloneNode(true) as SVGSVGElement;
  clone.querySelectorAll('[data-ui]').forEach(el => el.remove());

  const vb = svg.viewBox.baseVal;
  const width = vb.width * scale;
  const height = vb.height * scale;
  clone.setAttribute('width', String(width));
  clone.setAttribute('height', String(height));
  clone.setAttribute('xmlns', 'http://www.w3.org/2000/svg');
  clone.setAttribute('xmlns:xlink', 'http://www.w3.org/1999/xlink');
  clone.querySelectorAll('image').forEach(im => {
    const href = im.getAttribute('href');
    if (href) im.setAttributeNS('http://www.w3.org/1999/xlink', 'xlink:href', href);
  });

  const xml = new XMLSerializer().serializeToString(clone);
  const url = URL.createObjectURL(new Blob([xml], { type: 'image/svg+xml;charset=utf-8' }));
  try {
    const img = await loadImage(url);
    const canvas = createCanvas(width, height);
    canvas.getContext('2d')!.drawImage(img, 0, 0, width, height);
    return canvas.toDataURL('image/png');
  } finally {
    URL.revokeObjectURL(url);
  }
};
