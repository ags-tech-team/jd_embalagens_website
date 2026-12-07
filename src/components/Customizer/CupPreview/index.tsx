import React, { forwardRef, useRef, useState } from 'react';
import { Svg, ArtHit } from './styles';
import { BACKDROPS, Backdrop, CupSize, Finish } from '../cupConfig';

export const VB_W = 400;
export const VB_H = 460;
const CX = VB_W / 2;
const BOTTOM = 405;
const BAND_H = 15;

export interface ArtPlacement {
  x: number; // deslocamento horizontal, em frações da largura do copo
  y: number; // deslocamento vertical, em frações da altura do copo
  scale: number; // 1 = tamanho base
  rotation: number; // graus
}

export interface CupDesign {
  size: CupSize;
  finish: Finish;
  tint: string;
  rim: string | null;
  rimGradient: boolean;
  backdrop: Backdrop;
}

interface CupPreviewProps {
  design: CupDesign;
  artUrl: string | null;
  artAspect: number; // largura / altura
  placement: ArtPlacement;
  onPlacementChange: (next: Partial<ArtPlacement>) => void;
}

export const getCupGeometry = (size: CupSize) => {
  const top = BOTTOM - size.h;
  const rxT = size.wTop / 2;
  const rxB = rxT * 0.66;
  return { top, rxT, rxB, ryT: rxT * 0.13, ryB: rxB * 0.13 };
};

/** Tamanho base da estampa (scale = 1) para caber bem no copo. */
export const getArtBaseSize = (size: CupSize, aspect: number) => {
  const g = getCupGeometry(size);
  const avgW = g.rxT + g.rxB;
  let w = avgW * 0.62;
  let h = w / aspect;
  const maxH = size.h * 0.5;
  if (h > maxH) {
    h = maxH;
    w = h * aspect;
  }
  return { w, h };
};

const clamp = (v: number, min: number, max: number) => Math.max(min, Math.min(max, v));

export const CupPreview = forwardRef<SVGSVGElement, CupPreviewProps>(
  ({ design, artUrl, artAspect, placement, onPlacementChange }, ref) => {
    const innerRef = useRef<SVGSVGElement | null>(null);
    const dragRef = useRef<{ sx: number; sy: number; ox: number; oy: number } | null>(null);
    const [dragging, setDragging] = useState(false);
    const [focused, setFocused] = useState(false);

    const setRefs = (node: SVGSVGElement | null) => {
      innerRef.current = node;
      if (typeof ref === 'function') ref(node);
      else if (ref) (ref as React.MutableRefObject<SVGSVGElement | null>).current = node;
    };

    const { size, finish, tint, rim, rimGradient, backdrop } = design;
    const g = getCupGeometry(size);
    const { top, rxT, rxB, ryT, ryB } = g;
    const avgW = rxT + rxB;
    const bg = BACKDROPS.find(b => b.id === backdrop) || BACKDROPS[0];
    const darkBackdrop = backdrop !== 'claro';

    const bodyPath =
      `M ${CX - rxT} ${top} L ${CX - rxB} ${BOTTOM} ` +
      `A ${rxB} ${ryB} 0 0 0 ${CX + rxB} ${BOTTOM} L ${CX + rxT} ${top} ` +
      `A ${rxT} ${ryT} 0 0 1 ${CX - rxT} ${top} Z`;
    const rimFrontArc = `M ${CX - rxT} ${top} A ${rxT} ${ryT} 0 0 0 ${CX + rxT} ${top}`;
    const bottomArc = `M ${CX - rxB} ${BOTTOM} A ${rxB} ${ryB} 0 0 0 ${CX + rxB} ${BOTTOM}`;

    // Estampa
    const base = getArtBaseSize(size, artAspect);
    const artW = base.w * placement.scale;
    const artH = base.h * placement.scale;
    const artX = CX + placement.x * avgW;
    const artY = top + size.h * 0.5 + placement.y * size.h;

    const toSvgPoint = (e: React.PointerEvent) => {
      const svg = innerRef.current!;
      const pt = svg.createSVGPoint();
      pt.x = e.clientX;
      pt.y = e.clientY;
      const ctm = svg.getScreenCTM();
      return ctm ? pt.matrixTransform(ctm.inverse()) : pt;
    };

    const onPointerDown = (e: React.PointerEvent<SVGGElement>) => {
      e.currentTarget.setPointerCapture(e.pointerId);
      const p = toSvgPoint(e);
      dragRef.current = { sx: p.x, sy: p.y, ox: placement.x, oy: placement.y };
      setDragging(true);
    };

    const onPointerMove = (e: React.PointerEvent<SVGGElement>) => {
      const d = dragRef.current;
      if (!d) return;
      const p = toSvgPoint(e);
      onPlacementChange({
        x: clamp(d.ox + (p.x - d.sx) / avgW, -0.6, 0.6),
        y: clamp(d.oy + (p.y - d.sy) / size.h, -0.6, 0.6),
      });
    };

    const endDrag = () => {
      dragRef.current = null;
      setDragging(false);
    };

    const onKeyDown = (e: React.KeyboardEvent<SVGGElement>) => {
      const step = e.shiftKey ? 0.05 : 0.015;
      const moves: Record<string, Partial<ArtPlacement>> = {
        ArrowLeft: { x: clamp(placement.x - step, -0.6, 0.6) },
        ArrowRight: { x: clamp(placement.x + step, -0.6, 0.6) },
        ArrowUp: { y: clamp(placement.y - step, -0.6, 0.6) },
        ArrowDown: { y: clamp(placement.y + step, -0.6, 0.6) },
      };
      if (moves[e.key]) {
        e.preventDefault();
        onPlacementChange(moves[e.key]);
      }
    };

    // Cores do corpo por acabamento
    const bodyStops: Record<Finish, { offset: string; color: string; opacity: number }[]> = {
      cristal: [
        { offset: '0', color: '#FFFFFF', opacity: 0.1 },
        { offset: '0.5', color: '#FFFFFF', opacity: 0.18 },
        { offset: '1', color: '#FFFFFF', opacity: 0.1 },
      ],
      fosco: [
        { offset: '0', color: '#F4F7FA', opacity: 0.66 },
        { offset: '0.5', color: '#FFFFFF', opacity: 0.56 },
        { offset: '1', color: '#EAEFF4', opacity: 0.66 },
      ],
      fume: [
        { offset: '0', color: '#6C625C', opacity: 0.5 },
        { offset: '0.55', color: '#3B332F', opacity: 0.72 },
        { offset: '1', color: '#1E1815', opacity: 0.88 },
      ],
      colorido: [
        { offset: '0', color: tint, opacity: 0.5 },
        { offset: '1', color: tint, opacity: 0.72 },
      ],
    };
    const interiorOpacity: Record<Finish, number> = { cristal: 0.2, fosco: 0.72, fume: 0.6, colorido: 0.5 };
    const interiorColor: Record<Finish, string> = { cristal: '#FFFFFF', fosco: '#FFFFFF', fume: '#2B2421', colorido: tint };

    const lipColor = rim || 'rgba(255,255,255,0.8)';

    return (
      <Svg
        ref={setRefs}
        viewBox={`0 0 ${VB_W} ${VB_H}`}
        role="img"
        aria-label={`Copo de ${size.ml} ml em preview`}
      >
        <defs>
          <linearGradient id="stageBg" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0" stopColor={bg.from} />
            <stop offset="1" stopColor={bg.to} />
          </linearGradient>
          <linearGradient id="bodyFill" x1="0" y1="0" x2="1" y2="1" gradientUnits="objectBoundingBox">
            {bodyStops[finish].map(s => (
              <stop key={s.offset} offset={s.offset} stopColor={s.color} stopOpacity={s.opacity} />
            ))}
          </linearGradient>
          <linearGradient id="shade" x1="0" y1="0" x2="1" y2="0">
            <stop offset="0" stopColor="#000" stopOpacity="0.26" />
            <stop offset="0.1" stopColor="#000" stopOpacity="0.07" />
            <stop offset="0.22" stopColor="#fff" stopOpacity="0.3" />
            <stop offset="0.3" stopColor="#fff" stopOpacity="0.04" />
            <stop offset="0.7" stopColor="#000" stopOpacity="0" />
            <stop offset="0.88" stopColor="#000" stopOpacity="0.1" />
            <stop offset="1" stopColor="#000" stopOpacity="0.32" />
          </linearGradient>
          <linearGradient id="rimFade" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0" stopColor={rim || '#fff'} stopOpacity="0.95" />
            <stop offset="0.75" stopColor={rim || '#fff'} stopOpacity="0" />
          </linearGradient>
          <filter id="softShadow" x="-30%" y="-100%" width="160%" height="300%">
            <feGaussianBlur stdDeviation="7" />
          </filter>
          <clipPath id="cupClip">
            <path d={bodyPath} />
          </clipPath>
          <clipPath id="bandClip">
            <path d={bodyPath} />
            <ellipse cx={CX} cy={top} rx={rxT} ry={ryT} />
          </clipPath>
        </defs>

        <rect x="0" y="0" width={VB_W} height={VB_H} fill="url(#stageBg)" />

        {/* sombra */}
        <ellipse
          cx={CX}
          cy={BOTTOM + ryB + 3}
          rx={rxB * 1.3}
          ry={ryB * 1.2}
          fill="#000"
          opacity={darkBackdrop ? 0.5 : 0.28}
          filter="url(#softShadow)"
        />

        {/* corpo */}
        <g clipPath="url(#cupClip)">
          <rect x={CX - rxT - 2} y={top - ryT} width={rxT * 2 + 4} height={size.h + ryT + ryB + 4} fill="url(#bodyFill)" />

          {rim && rimGradient && (
            <rect x={CX - rxT - 2} y={top - ryT} width={rxT * 2 + 4} height={size.h * 0.85} fill="url(#rimFade)" />
          )}

          {artUrl && (
            <ArtHit
              $dragging={dragging}
              tabIndex={0}
              aria-label="Estampa. Arraste ou use as setas do teclado para mover."
              transform={`translate(${artX} ${artY}) rotate(${placement.rotation})`}
              onPointerDown={onPointerDown}
              onPointerMove={onPointerMove}
              onPointerUp={endDrag}
              onPointerCancel={endDrag}
              onKeyDown={onKeyDown}
              onFocus={() => setFocused(true)}
              onBlur={() => setFocused(false)}
            >
              <image
                href={artUrl}
                x={-artW / 2}
                y={-artH / 2}
                width={artW}
                height={artH}
                preserveAspectRatio="none"
                opacity="0.96"
              />
            </ArtHit>
          )}

          {rim && (
            <path
              d={rimFrontArc}
              transform={`translate(0 ${BAND_H / 2})`}
              fill="none"
              stroke={rim}
              strokeWidth={BAND_H}
              clipPath="url(#bandClip)"
              style={{ pointerEvents: 'none' }}
            />
          )}

          <rect
            x={CX - rxT - 2}
            y={top - ryT}
            width={rxT * 2 + 4}
            height={size.h + ryT + ryB + 4}
            fill="url(#shade)"
            style={{ pointerEvents: 'none' }}
          />
        </g>

        {/* contorno da estampa (só na tela, não vai pro PNG) */}
        {artUrl && (dragging || focused) && (
          <g data-ui="true" transform={`translate(${artX} ${artY}) rotate(${placement.rotation})`} style={{ pointerEvents: 'none' }}>
            <rect
              x={-artW / 2 - 3}
              y={-artH / 2 - 3}
              width={artW + 6}
              height={artH + 6}
              fill="none"
              stroke="#00AEEF"
              strokeWidth="1.5"
              strokeDasharray="5 4"
              rx="3"
            />
          </g>
        )}

        {/* abertura do copo */}
        <ellipse cx={CX} cy={top} rx={rxT} ry={ryT} fill={interiorColor[finish]} fillOpacity={interiorOpacity[finish]} />
        <ellipse cx={CX} cy={top + 1.5} rx={rxT - 4} ry={Math.max(1, ryT - 2.5)} fill="none" stroke="#000" strokeOpacity="0.1" strokeWidth="1.2" />
        <ellipse cx={CX} cy={top} rx={rxT} ry={ryT} fill="none" stroke={lipColor} strokeWidth={rim ? 3.5 : 2.5} />
        {!rim && <ellipse cx={CX} cy={top + 3} rx={rxT} ry={ryT} fill="none" stroke="#fff" strokeOpacity="0.35" strokeWidth="1.5" />}

        {/* fundo do copo */}
        <path d={bottomArc} fill="none" stroke="#fff" strokeOpacity="0.55" strokeWidth="2" />
        <ellipse cx={CX} cy={BOTTOM - 5} rx={rxB * 0.82} ry={ryB * 0.82} fill="none" stroke="#fff" strokeOpacity="0.28" strokeWidth="1.2" />
      </Svg>
    );
  }
);

CupPreview.displayName = 'CupPreview';
