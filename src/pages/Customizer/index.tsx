import React, { useDeferredValue, useEffect, useMemo, useRef, useState } from 'react';
import { Helmet } from 'react-helmet-async';
import { CupPreview, ArtPlacement, CupDesign } from '../../components/Customizer/CupPreview';
import {
  BACKDROPS,
  Backdrop,
  CUP_SIZES,
  FINISHES,
  FONTS,
  Finish,
  INK_COLORS,
  PHRASE_PRESETS,
  QUANTITY_PRESETS,
  RIM_COLORS,
  TINT_COLORS,
  WHATSAPP_NUMBER,
} from '../../components/Customizer/cupConfig';
import {
  ACCEPTED_TYPES,
  MAX_FILE_MB,
  ensureFont,
  fileToCanvas,
  hasTransparency,
  recolor,
  removeWhiteBackground,
  svgToPngDataUrl,
  textToCanvas,
  trimTransparent,
} from '../../components/Customizer/imageUtils';
import { useCart } from '../../contexts/CartContext';
import { PreFooter } from '../../components/PreFooter';
import { Footer } from '../../components/Footer';
import {
  BackdropDot,
  BackdropPicker,
  ButtonStack,
  CustomColor,
  Divider,
  DropZone,
  Field,
  FieldLabel,
  FinePrint,
  FinishButton,
  FinishDot,
  FinishGrid,
  FontButton,
  FontRow,
  LinkButton,
  LogoCard,
  LogoMeta,
  LogoThumb,
  Notice,
  OutlineButton,
  Panel,
  PanelBody,
  PanelHead,
  PhraseChip,
  PhraseGrid,
  QtyRow,
  SegButton,
  Segmented,
  SizeButton,
  SizeRow,
  SliderRow,
  Stage,
  StageBadge,
  StageBar,
  StageButton,
  StageHint,
  Summary,
  Swatch,
  SwatchNone,
  SwatchRow,
  Switch,
  Tab,
  Tabs,
  TextArea,
  VisuallyHidden,
  WhatsButton,
  Workspace,
} from './styles';

type TabId = 'copo' | 'estampa' | 'pedido';
type ArtMode = 'none' | 'logo' | 'frase';

const DEFAULT_PLACEMENT: ArtPlacement = { x: 0, y: 0.04, scale: 1, rotation: 0 };

const finishDotBg = (id: Finish, tint: string) => {
  switch (id) {
    case 'cristal':
      return 'linear-gradient(135deg, rgba(255,255,255,0.9), rgba(200,220,240,0.35))';
    case 'fosco':
      return 'linear-gradient(135deg, #ffffff, #dfe6ee)';
    case 'fume':
      return 'linear-gradient(135deg, #7a6f68, #1e1815)';
    default:
      return `linear-gradient(135deg, ${tint}, ${tint}cc)`;
  }
};

const WhatsIcon = () => (
  <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" width="20" height="20" fill="white" aria-hidden="true">
    <path d="M12.032 2.5c-5.252 0-9.516 4.264-9.516 9.516 0 1.677.437 3.31 1.263 4.737L2.5 21.5l4.844-1.278c1.38.795 2.98 1.229 4.688 1.229 5.252 0 9.516-4.264 9.516-9.516S17.284 2.5 12.032 2.5zm0 17.516c-1.542 0-3.034-.424-4.324-1.21l-.31-.184-2.874.758.766-2.806-.202-.322c-.84-1.35-1.283-2.887-1.283-4.458 0-4.42 3.595-8.014 8.014-8.014 4.418 0 8.013 3.595 8.013 8.014s-3.595 8.014-8.013 8.014z" />
  </svg>
);

export const Customizer = () => {
  const { addToCart } = useCart();
  const svgRef = useRef<SVGSVGElement | null>(null);
  const fileRef = useRef<HTMLInputElement | null>(null);

  const [tab, setTab] = useState<TabId>('copo');

  // copo
  const [sizeMl, setSizeMl] = useState(440);
  const [finish, setFinish] = useState<Finish>('cristal');
  const [tint, setTint] = useState(TINT_COLORS[0].hex);
  const [rim, setRim] = useState<string | null>(null);
  const [rimGradient, setRimGradient] = useState(false);
  const [backdrop, setBackdrop] = useState<Backdrop>('claro');

  // estampa
  const [mode, setMode] = useState<ArtMode>('none');
  const [placement, setPlacement] = useState<ArtPlacement>(DEFAULT_PLACEMENT);
  const [ink, setInk] = useState<string | null>(null);

  // logo
  const [rawLogo, setRawLogo] = useState<HTMLCanvasElement | null>(null);
  const [logoName, setLogoName] = useState('');
  const [logoHadAlpha, setLogoHadAlpha] = useState(false);
  const [removeBg, setRemoveBg] = useState(true);
  const [removeInner, setRemoveInner] = useState(false);
  const [tolerance, setTolerance] = useState(35);
  const deferredTolerance = useDeferredValue(tolerance);
  const [dragOver, setDragOver] = useState(false);
  const [loadingLogo, setLoadingLogo] = useState(false);
  const [logoError, setLogoError] = useState('');

  // frase
  const [phraseText, setPhraseText] = useState(PHRASE_PRESETS[0].lines.join('\n'));
  const [phraseId, setPhraseId] = useState<string | null>(PHRASE_PRESETS[0].id);
  const [fontId, setFontId] = useState(PHRASE_PRESETS[0].font);
  const [phraseCanvas, setPhraseCanvas] = useState<HTMLCanvasElement | null>(null);

  // pedido
  const [quantity, setQuantity] = useState(100);
  const [busy, setBusy] = useState(false);
  const [notice, setNotice] = useState('');

  const size = CUP_SIZES.find(s => s.ml === sizeMl) || CUP_SIZES[2];

  /* ── processamento da logo ── */
  const processedLogo = useMemo(() => {
    if (!rawLogo) return null;
    if (removeBg && !logoHadAlpha) {
      const { canvas, removedRatio } = removeWhiteBackground(rawLogo, deferredTolerance, removeInner);
      return { canvas: trimTransparent(canvas), removedRatio };
    }
    return { canvas: trimTransparent(rawLogo), removedRatio: 0 };
  }, [rawLogo, removeBg, logoHadAlpha, deferredTolerance, removeInner]);

  /* ── texto vira imagem (espera a fonte carregar) ── */
  useEffect(() => {
    if (mode !== 'frase') return;
    let cancelled = false;
    const font = FONTS.find(f => f.id === fontId) || FONTS[0];
    const lines = phraseText.split('\n');
    ensureFont(font.family, font.weight).then(() => {
      if (cancelled) return;
      const hasText = lines.some(l => l.trim());
      setPhraseCanvas(hasText ? textToCanvas(lines, font.family, font.weight, '#000000') : null);
    });
    return () => {
      cancelled = true;
    };
  }, [mode, phraseText, fontId]);

  /* ── arte final (logo ou frase, já na cor escolhida) ── */
  const art = useMemo(() => {
    const base = mode === 'logo' ? processedLogo?.canvas : mode === 'frase' ? phraseCanvas : null;
    if (!base) return null;
    const inkHex = ink ?? (mode === 'frase' ? '#111111' : null);
    const finalCanvas = inkHex ? recolor(base, inkHex) : base;
    return { url: finalCanvas.toDataURL('image/png'), aspect: finalCanvas.width / finalCanvas.height };
  }, [mode, processedLogo, phraseCanvas, ink]);

  const design: CupDesign = { size, finish, tint, rim, rimGradient, backdrop };

  const updatePlacement = (next: Partial<ArtPlacement>) => setPlacement(prev => ({ ...prev, ...next }));

  /* ── upload ── */
  const handleFile = async (file: File | undefined | null) => {
    if (!file) return;
    setLogoError('');
    if (!ACCEPTED_TYPES.includes(file.type)) {
      setLogoError('Formato não aceito. Envie um arquivo PNG ou JPG (também aceitamos WebP e SVG).');
      return;
    }
    if (file.size > MAX_FILE_MB * 1024 * 1024) {
      setLogoError(`O arquivo tem mais de ${MAX_FILE_MB} MB. Envie uma versão menor.`);
      return;
    }
    setLoadingLogo(true);
    try {
      const canvas = await fileToCanvas(file);
      setLogoHadAlpha(hasTransparency(canvas));
      setRawLogo(canvas);
      setLogoName(file.name);
      setRemoveBg(true);
      setRemoveInner(false);
      setTolerance(35);
      setInk(null);
      setPlacement(DEFAULT_PLACEMENT);
      setMode('logo');
    } catch (err) {
      setLogoError(err instanceof Error ? err.message : 'Não foi possível abrir essa imagem.');
    } finally {
      setLoadingLogo(false);
      if (fileRef.current) fileRef.current.value = '';
    }
  };

  const clearLogo = () => {
    setRawLogo(null);
    setLogoName('');
    setLogoError('');
  };

  const pickPhrase = (id: string) => {
    const preset = PHRASE_PRESETS.find(p => p.id === id);
    if (!preset) return;
    setPhraseId(id);
    setPhraseText(preset.lines.join('\n'));
    setFontId(preset.font);
    setPlacement(prev => ({ ...prev, x: 0, y: 0.04 }));
  };

  /* ── textos do pedido ── */
  const finishLabel = FINISHES.find(f => f.id === finish)?.label || '';
  const colorName = (hex: string | null, list: { name: string; hex: string }[]) =>
    hex ? list.find(c => c.hex.toLowerCase() === hex.toLowerCase())?.name || hex.toUpperCase() : '';

  const finishText = finish === 'colorido' ? `Colorido (${colorName(tint, TINT_COLORS)})` : finishLabel;
  const rimText = rim ? `${colorName(rim, RIM_COLORS)}${rimGradient ? ' com degradê' : ''}` : 'Sem borda colorida';
  const artText = !art
    ? 'Sem estampa'
    : mode === 'logo'
    ? 'Minha logo'
    : `Frase: ${phraseText.split('\n').map(l => l.trim()).filter(Boolean).join(' / ')}`;
  const inkText = art ? (ink ? colorName(ink, INK_COLORS) : mode === 'frase' ? 'Preto' : 'Cores originais') : '';

  const handleWhatsApp = () => {
    const lines = [
      '*PEDIDO - Copo personalizado (via site JD Color Copo & Pack Clean)*',
      '',
      `*Tamanho:* ${size.ml} ml`,
      `*Acabamento:* ${finishText}`,
      `*Borda:* ${rimText}`,
      `*Estampa:* ${artText}`,
      art ? `*Cor da estampa:* ${inkText}` : '',
      `*Quantidade:* ${quantity} un`,
      '',
      art && mode === 'logo'
        ? '*Observações:* Vou enviar a imagem do projeto e o arquivo original da minha logo aqui na conversa. Gostaria de um orçamento.'
        : '*Observações:* Vou enviar a imagem do projeto aqui na conversa. Gostaria de um orçamento.',
    ].filter((l, i, arr) => l !== '' || arr[i - 1] !== '');
    window.open(`https://wa.me/${WHATSAPP_NUMBER}?text=${encodeURIComponent(lines.join('\n'))}`, '_blank');
  };

  const handleDownload = async () => {
    if (!svgRef.current) return;
    setBusy(true);
    try {
      const url = await svgToPngDataUrl(svgRef.current, 2);
      const a = document.createElement('a');
      a.href = url;
      a.download = `meu-copo-${size.ml}ml.png`;
      a.click();
      setNotice('Imagem baixada. Envie junto com o pedido no WhatsApp.');
    } catch {
      setNotice('Não foi possível gerar a imagem. Tente de novo.');
    } finally {
      setBusy(false);
    }
  };

  const handleAddToCart = async () => {
    if (!svgRef.current) return;
    setBusy(true);
    try {
      const image = await svgToPngDataUrl(svgRef.current, 0.5);
      const name = `Copo personalizado ${size.ml}ml - ${finishText}, borda: ${rimText}, estampa: ${artText} (${quantity} un)`;
      addToCart({ id: Date.now(), name, image });
      setNotice('Copo adicionado ao carrinho.');
    } catch {
      setNotice('Não foi possível adicionar ao carrinho. Tente de novo.');
    } finally {
      setBusy(false);
    }
  };

  useEffect(() => {
    if (!notice) return;
    const t = setTimeout(() => setNotice(''), 4500);
    return () => clearTimeout(t);
  }, [notice]);

  const hasArt = mode !== 'none' && !!art;
  const isCustomRim = rim !== null && !RIM_COLORS.some(c => c.hex.toLowerCase() === rim.toLowerCase());
  const isCustomTint = !TINT_COLORS.some(c => c.hex.toLowerCase() === tint.toLowerCase());
  const isCustomInk = ink !== null && !INK_COLORS.some(c => c.hex.toLowerCase() === ink.toLowerCase());

  return (
    <>
      <Helmet>
        <title>Monte seu copo | JD Color Copo & Pack Clean</title>
        <meta
          name="description"
          content="Monte seu copo personalizado: escolha tamanho, cor, borda e acabamento, coloque sua logo ou uma frase e peça o orçamento pelo WhatsApp."
        />
        <link rel="canonical" href="https://www.jdcolorcopo.com.br/monte-seu-copo" />
      </Helmet>

      <Workspace>
        <Stage>
          <CupPreview
            ref={svgRef}
            design={design}
            artUrl={hasArt ? art!.url : null}
            artAspect={art?.aspect || 1}
            placement={placement}
            onPlacementChange={updatePlacement}
          />
          <StageBadge>{size.ml} ml</StageBadge>
          <StageBar>
            <BackdropPicker role="group" aria-label="Fundo da visualização">
              {BACKDROPS.map(b => (
                <BackdropDot
                  key={b.id}
                  type="button"
                  $from={b.from}
                  $to={b.to}
                  $active={backdrop === b.id}
                  aria-label={b.label}
                  aria-pressed={backdrop === b.id}
                  onClick={() => setBackdrop(b.id)}
                />
              ))}
            </BackdropPicker>
            {hasArt && <StageHint>Arraste a estampa para posicionar</StageHint>}
            {hasArt && (
              <StageButton type="button" onClick={() => updatePlacement({ x: 0, y: DEFAULT_PLACEMENT.y })}>
                Centralizar
              </StageButton>
            )}
          </StageBar>
        </Stage>

        <Panel>
          <PanelHead>
            <h1>Monte seu copo</h1>
            <p>Escolha o tamanho e as cores, coloque sua logo ou uma frase e peça o orçamento.</p>
          </PanelHead>

          <Tabs role="tablist">
            {([
              ['copo', 'Copo'],
              ['estampa', 'Estampa'],
              ['pedido', 'Pedido'],
            ] as [TabId, string][]).map(([id, label]) => (
              <Tab key={id} type="button" role="tab" aria-selected={tab === id} $active={tab === id} onClick={() => setTab(id)}>
                {label}
              </Tab>
            ))}
          </Tabs>

          <PanelBody>
            {tab === 'copo' && (
              <>
                <Field>
                  <FieldLabel>Tamanho</FieldLabel>
                  <SizeRow>
                    {CUP_SIZES.map(s => {
                      const k = 0.2;
                      const w = s.wTop * k;
                      const h = s.h * k;
                      return (
                        <SizeButton
                          key={s.ml}
                          type="button"
                          $active={s.ml === sizeMl}
                          aria-pressed={s.ml === sizeMl}
                          onClick={() => setSizeMl(s.ml)}
                        >
                          <svg viewBox="0 0 60 56" aria-hidden="true">
                            <polygon
                              points={`${30 - w / 2},${56 - h} ${30 + w / 2},${56 - h} ${30 + (w * 0.66) / 2},56 ${30 - (w * 0.66) / 2},56`}
                              fill="currentColor"
                              fillOpacity="0.14"
                              stroke="currentColor"
                              strokeWidth="2"
                              strokeLinejoin="round"
                            />
                          </svg>
                          {s.ml}ml
                        </SizeButton>
                      );
                    })}
                  </SizeRow>
                </Field>

                <Field>
                  <FieldLabel>Acabamento do copo</FieldLabel>
                  <FinishGrid>
                    {FINISHES.map(f => (
                      <FinishButton
                        key={f.id}
                        type="button"
                        $active={finish === f.id}
                        aria-pressed={finish === f.id}
                        onClick={() => setFinish(f.id)}
                      >
                        <FinishDot $bg={finishDotBg(f.id, tint)} />
                        <span>
                          <strong>{f.label}</strong>
                          <small>{f.hint}</small>
                        </span>
                      </FinishButton>
                    ))}
                  </FinishGrid>
                </Field>

                {finish === 'colorido' && (
                  <Field>
                    <FieldLabel>Cor do copo</FieldLabel>
                    <SwatchRow>
                      {TINT_COLORS.map(c => (
                        <Swatch
                          key={c.hex}
                          type="button"
                          $color={c.hex}
                          $active={tint.toLowerCase() === c.hex.toLowerCase()}
                          title={c.name}
                          aria-label={c.name}
                          onClick={() => setTint(c.hex)}
                        />
                      ))}
                      <CustomColor $active={isCustomTint} title="Outra cor">
                        <input type="color" value={tint} aria-label="Escolher outra cor do copo" onChange={e => setTint(e.target.value)} />
                      </CustomColor>
                    </SwatchRow>
                  </Field>
                )}

                <Divider />

                <Field>
                  <FieldLabel>
                    Cor da borda <small>{rim ? colorName(rim, RIM_COLORS) : 'sem borda colorida'}</small>
                  </FieldLabel>
                  <SwatchRow>
                    <SwatchNone
                      type="button"
                      $color="transparent"
                      $active={rim === null}
                      title="Sem borda colorida"
                      aria-label="Sem borda colorida"
                      onClick={() => setRim(null)}
                    />
                    {RIM_COLORS.map(c => (
                      <Swatch
                        key={c.hex}
                        type="button"
                        $color={c.hex}
                        $active={rim?.toLowerCase() === c.hex.toLowerCase()}
                        title={c.name}
                        aria-label={c.name}
                        onClick={() => setRim(c.hex)}
                      />
                    ))}
                    <CustomColor $active={isCustomRim} title="Outra cor">
                      <input type="color" value={rim || '#0b3fa8'} aria-label="Escolher outra cor de borda" onChange={e => setRim(e.target.value)} />
                    </CustomColor>
                  </SwatchRow>
                  <Switch>
                    Degradê da borda para baixo
                    <input type="checkbox" checked={rimGradient} disabled={!rim} onChange={e => setRimGradient(e.target.checked)} />
                  </Switch>
                </Field>
              </>
            )}

            {tab === 'estampa' && (
              <>
                <Segmented role="group" aria-label="Tipo de estampa">
                  <SegButton type="button" $active={mode === 'none'} onClick={() => setMode('none')}>
                    Sem estampa
                  </SegButton>
                  <SegButton type="button" $active={mode === 'logo'} onClick={() => setMode('logo')}>
                    Minha logo
                  </SegButton>
                  <SegButton type="button" $active={mode === 'frase'} onClick={() => setMode('frase')}>
                    Frase
                  </SegButton>
                </Segmented>

                {mode === 'logo' && (
                  <>
                    <VisuallyHidden
                      ref={fileRef}
                      type="file"
                      accept="image/png,image/jpeg,image/webp,image/svg+xml"
                      onChange={e => handleFile(e.target.files?.[0])}
                      aria-label="Enviar logo"
                      tabIndex={-1}
                    />

                    {!rawLogo ? (
                      <DropZone
                        $over={dragOver}
                        onDragOver={e => {
                          e.preventDefault();
                          setDragOver(true);
                        }}
                        onDragLeave={() => setDragOver(false)}
                        onDrop={e => {
                          e.preventDefault();
                          setDragOver(false);
                          handleFile(e.dataTransfer.files?.[0]);
                        }}
                      >
                        <strong>{loadingLogo ? 'Abrindo imagem...' : 'Envie a sua logo'}</strong>
                        <span>PNG com fundo transparente é o ideal. JPG com fundo branco também funciona: o fundo sai sozinho.</span>
                        <OutlineButton type="button" style={{ width: 'auto', marginTop: '0.5rem' }} onClick={() => fileRef.current?.click()}>
                          Escolher arquivo
                        </OutlineButton>
                      </DropZone>
                    ) : (
                      <>
                        <LogoCard>
                          <LogoThumb>{art && <img src={art.url} alt="Sua logo sem fundo" />}</LogoThumb>
                          <LogoMeta>
                            <strong>{logoName}</strong>
                            <span>
                              {logoHadAlpha
                                ? 'Fundo transparente: nada a remover.'
                                : !removeBg
                                ? 'Fundo original mantido.'
                                : (processedLogo?.removedRatio || 0) < 0.01
                                ? 'Não achamos fundo branco para remover.'
                                : 'Fundo branco removido automaticamente.'}
                            </span>
                          </LogoMeta>
                          <div>
                            <LinkButton type="button" onClick={() => fileRef.current?.click()}>
                              Trocar
                            </LinkButton>
                            <br />
                            <LinkButton type="button" onClick={clearLogo}>
                              Remover
                            </LinkButton>
                          </div>
                        </LogoCard>

                        {!logoHadAlpha && (
                          <Field>
                            <Switch>
                              Remover fundo branco
                              <input type="checkbox" checked={removeBg} onChange={e => setRemoveBg(e.target.checked)} />
                            </Switch>
                            {removeBg && (
                              <>
                                <SliderRow>
                                  Sensibilidade
                                  <input
                                    type="range"
                                    min={5}
                                    max={90}
                                    value={tolerance}
                                    onChange={e => setTolerance(Number(e.target.value))}
                                  />
                                  <output>{tolerance}</output>
                                </SliderRow>
                                <Switch>
                                  Remover também o branco dentro da logo
                                  <input type="checkbox" checked={removeInner} onChange={e => setRemoveInner(e.target.checked)} />
                                </Switch>
                              </>
                            )}
                          </Field>
                        )}
                      </>
                    )}

                    {logoError && <Notice $tone="error" role="alert">{logoError}</Notice>}
                  </>
                )}

                {mode === 'frase' && (
                  <>
                    <Field>
                      <FieldLabel>Frases prontas</FieldLabel>
                      <PhraseGrid>
                        {PHRASE_PRESETS.map(p => (
                          <PhraseChip
                            key={p.id}
                            type="button"
                            $active={phraseId === p.id}
                            aria-pressed={phraseId === p.id}
                            onClick={() => pickPhrase(p.id)}
                          >
                            {p.lines.slice(0, 2).join(' ')}
                          </PhraseChip>
                        ))}
                      </PhraseGrid>
                    </Field>

                    <Field>
                      <FieldLabel>
                        Sua frase <small>uma linha por linha do copo</small>
                      </FieldLabel>
                      <TextArea
                        value={phraseText}
                        maxLength={160}
                        onChange={e => {
                          setPhraseText(e.target.value);
                          setPhraseId(null);
                        }}
                        aria-label="Texto da frase"
                      />
                    </Field>

                    <Field>
                      <FieldLabel>Letra</FieldLabel>
                      <FontRow>
                        {FONTS.map(f => (
                          <FontButton
                            key={f.id}
                            type="button"
                            $active={fontId === f.id}
                            $family={f.family}
                            aria-pressed={fontId === f.id}
                            onClick={() => setFontId(f.id)}
                          >
                            {f.label}
                          </FontButton>
                        ))}
                      </FontRow>
                    </Field>
                  </>
                )}

                {hasArt && (
                  <>
                    <Divider />
                    <Field>
                      <FieldLabel>
                        Cor da estampa <small>{ink ? colorName(ink, INK_COLORS) : mode === 'frase' ? 'preto' : 'cores originais'}</small>
                      </FieldLabel>
                      <SwatchRow>
                        {mode === 'logo' && (
                          <Swatch
                            type="button"
                            $color="conic-gradient(#e53935, #ffd21f, #2e9e55, #4fc3f7, #8e4dd0, #e53935)"
                            $active={ink === null}
                            title="Cores originais"
                            aria-label="Cores originais"
                            onClick={() => setInk(null)}
                          />
                        )}
                        {INK_COLORS.map(c => (
                          <Swatch
                            key={c.hex}
                            type="button"
                            $color={c.hex}
                            $active={ink?.toLowerCase() === c.hex.toLowerCase() || (ink === null && mode === 'frase' && c.hex === '#111111')}
                            title={c.name}
                            aria-label={c.name}
                            onClick={() => setInk(c.hex)}
                          />
                        ))}
                        <CustomColor $active={isCustomInk} title="Outra cor">
                          <input type="color" value={ink || '#111111'} aria-label="Escolher outra cor de estampa" onChange={e => setInk(e.target.value)} />
                        </CustomColor>
                      </SwatchRow>
                    </Field>

                    <Field>
                      <SliderRow>
                        Tamanho
                        <input
                          type="range"
                          min={20}
                          max={220}
                          value={Math.round(placement.scale * 100)}
                          onChange={e => updatePlacement({ scale: Number(e.target.value) / 100 })}
                        />
                        <output>{Math.round(placement.scale * 100)}%</output>
                      </SliderRow>
                      <SliderRow>
                        Giro
                        <input
                          type="range"
                          min={-45}
                          max={45}
                          value={placement.rotation}
                          onChange={e => updatePlacement({ rotation: Number(e.target.value) })}
                        />
                        <output>{placement.rotation}°</output>
                      </SliderRow>
                      <SliderRow>
                        Horizontal
                        <input
                          type="range"
                          min={-50}
                          max={50}
                          value={Math.round(placement.x * 100)}
                          onChange={e => updatePlacement({ x: Number(e.target.value) / 100 })}
                        />
                        <output>{Math.round(placement.x * 100)}</output>
                      </SliderRow>
                      <SliderRow>
                        Vertical
                        <input
                          type="range"
                          min={-50}
                          max={50}
                          value={Math.round(placement.y * 100)}
                          onChange={e => updatePlacement({ y: Number(e.target.value) / 100 })}
                        />
                        <output>{Math.round(placement.y * 100)}</output>
                      </SliderRow>
                    </Field>
                  </>
                )}

                {mode === 'none' && <FinePrint>Sem estampa, o copo vai liso. Se preferir, escolha “Minha logo” ou “Frase”.</FinePrint>}
              </>
            )}

            {tab === 'pedido' && (
              <>
                <Summary>
                  <dt>Tamanho</dt>
                  <dd>{size.ml} ml</dd>
                  <dt>Acabamento</dt>
                  <dd>{finishText}</dd>
                  <dt>Borda</dt>
                  <dd>{rimText}</dd>
                  <dt>Estampa</dt>
                  <dd>{artText}</dd>
                  {art && (
                    <>
                      <dt>Cor da estampa</dt>
                      <dd>{inkText}</dd>
                    </>
                  )}
                </Summary>

                <Field>
                  <FieldLabel>Quantidade</FieldLabel>
                  <QtyRow>
                    {QUANTITY_PRESETS.map(q => (
                      <PhraseChip key={q} type="button" $active={quantity === q} aria-pressed={quantity === q} onClick={() => setQuantity(q)}>
                        {q} un
                      </PhraseChip>
                    ))}
                    <input
                      type="number"
                      min={1}
                      value={quantity}
                      aria-label="Outra quantidade"
                      onChange={e => setQuantity(Math.max(1, Number(e.target.value) || 1))}
                    />
                  </QtyRow>
                </Field>

                <ButtonStack>
                  <WhatsButton type="button" onClick={handleWhatsApp}>
                    <WhatsIcon />
                    Pedir orçamento no WhatsApp
                  </WhatsButton>
                  <OutlineButton type="button" disabled={busy} onClick={handleDownload}>
                    Baixar imagem do projeto
                  </OutlineButton>
                  <OutlineButton type="button" disabled={busy} onClick={handleAddToCart}>
                    Adicionar ao carrinho
                  </OutlineButton>
                </ButtonStack>

                {notice && <Notice role="status">{notice}</Notice>}

                <FinePrint>
                  O WhatsApp abre com as escolhas já escritas. Baixe a imagem e envie junto com o arquivo original da logo. A visualização é uma
                  simulação: nossa equipe confirma cores, acabamento e valores no orçamento.
                </FinePrint>
              </>
            )}
          </PanelBody>
        </Panel>
      </Workspace>

      <PreFooter />
      <Footer />
    </>
  );
};
