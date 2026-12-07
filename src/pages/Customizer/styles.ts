import styled, { css } from 'styled-components';

const focusRing = css`
  &:focus-visible {
    outline: 3px solid ${p => p.theme.colors.vibrant};
    outline-offset: 2px;
  }
`;

/* ───────── layout geral ───────── */

export const Workspace = styled.section`
  display: flex;
  flex-direction: column;
  gap: 0.75rem;
  padding: 0.75rem 4% 1rem;
  height: calc(100vh - 70px);
  height: calc(100dvh - 70px);
  min-height: 560px;
  background: ${p => p.theme.colors.background};

  @media (min-width: 992px) {
    display: grid;
    grid-template-columns: minmax(0, 1.05fr) minmax(400px, 0.95fr);
    gap: 1.5rem;
    padding: 1.25rem 5% 1.5rem;
    height: calc(100vh - 90px);
    height: calc(100dvh - 90px);
  }
`;

export const Stage = styled.div`
  position: relative;
  flex: 0 0 40%;
  min-height: 0;
  border-radius: 20px;
  overflow: hidden;
  border: 1px solid ${p => p.theme.colors.border};
  box-shadow: 0 10px 30px rgba(11, 31, 53, 0.12);

  @media (min-width: 992px) {
    flex: initial;
  }
`;

export const StageBadge = styled.div`
  position: absolute;
  top: 12px;
  left: 14px;
  padding: 6px 14px;
  border-radius: 50px;
  background: rgba(11, 31, 53, 0.78);
  color: #fff;
  font-size: 0.85rem;
  font-weight: 700;
  backdrop-filter: blur(6px);
  pointer-events: none;
`;

export const StageBar = styled.div`
  position: absolute;
  left: 12px;
  right: 12px;
  bottom: 12px;
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 0.5rem;
  pointer-events: none;

  > * {
    pointer-events: auto;
  }
`;

export const BackdropPicker = styled.div`
  display: flex;
  gap: 6px;
  padding: 5px;
  border-radius: 50px;
  background: rgba(255, 255, 255, 0.82);
  backdrop-filter: blur(6px);
`;

export const BackdropDot = styled.button<{ $from: string; $to: string; $active: boolean }>`
  width: 24px;
  height: 24px;
  border-radius: 50%;
  border: 2px solid ${p => (p.$active ? '#0072BC' : 'transparent')};
  background: linear-gradient(160deg, ${p => p.$from}, ${p => p.$to});
  box-shadow: 0 0 0 1px rgba(0, 0, 0, 0.15) inset;
  cursor: pointer;
  padding: 0;
  ${focusRing}
`;

export const StageHint = styled.span`
  display: none;
  padding: 6px 12px;
  border-radius: 50px;
  background: rgba(255, 255, 255, 0.82);
  color: #20324a;
  font-size: 0.78rem;
  font-weight: 600;
  backdrop-filter: blur(6px);

  @media (min-width: 560px) {
    display: inline-block;
  }
`;

export const StageButton = styled.button`
  padding: 7px 14px;
  border: none;
  border-radius: 50px;
  background: rgba(255, 255, 255, 0.9);
  color: #0b1f35;
  font-family: inherit;
  font-size: 0.8rem;
  font-weight: 700;
  cursor: pointer;
  transition: background 0.2s ease;

  &:hover {
    background: #fff;
  }
  ${focusRing}
`;

/* ───────── painel de controles ───────── */

export const Panel = styled.div`
  flex: 1;
  min-height: 0;
  display: flex;
  flex-direction: column;
  border-radius: 20px;
  background: ${p => p.theme.colors.cardBg};
  border: 1px solid ${p => p.theme.colors.border};
  overflow: hidden;
`;

export const PanelHead = styled.div`
  padding: 0.9rem 1.25rem 0;

  h1 {
    font-size: 1.25rem;
    font-weight: 800;
    color: ${p => p.theme.colors.royal};
    line-height: 1.2;
  }

  p {
    display: none;
    margin-top: 0.25rem;
    font-size: 0.9rem;
    color: ${p => p.theme.colors.text};
    opacity: 0.75;
  }

  @media (min-width: 992px) {
    padding-top: 1.1rem;

    h1 {
      font-size: 1.6rem;
    }

    p {
      display: block;
    }
  }
`;

export const Tabs = styled.div`
  display: flex;
  gap: 0.25rem;
  padding: 0.75rem 1.25rem 0;
  border-bottom: 1px solid ${p => p.theme.colors.border};
`;

export const Tab = styled.button<{ $active: boolean }>`
  flex: 1;
  padding: 0.7rem 0.5rem;
  border: none;
  border-bottom: 3px solid ${p => (p.$active ? p.theme.colors.vibrant : 'transparent')};
  background: transparent;
  color: ${p => (p.$active ? p.theme.colors.royal : p.theme.colors.text)};
  opacity: ${p => (p.$active ? 1 : 0.7)};
  font-family: inherit;
  font-size: 0.95rem;
  font-weight: 700;
  cursor: pointer;
  transition: all 0.2s ease;

  &:hover {
    opacity: 1;
  }
  ${focusRing}
`;

export const PanelBody = styled.div`
  flex: 1;
  min-height: 0;
  overflow-y: auto;
  padding: 1.25rem;
  display: flex;
  flex-direction: column;
  gap: 1.5rem;
`;

export const Field = styled.div`
  display: flex;
  flex-direction: column;
  gap: 0.6rem;
`;

export const FieldLabel = styled.div`
  display: flex;
  align-items: baseline;
  justify-content: space-between;
  gap: 0.5rem;
  font-size: 0.95rem;
  font-weight: 700;
  color: ${p => p.theme.colors.text};

  small {
    font-size: 0.8rem;
    font-weight: 500;
    opacity: 0.7;
  }
`;

export const Divider = styled.hr`
  border: none;
  border-top: 1px solid ${p => p.theme.colors.border};
`;

/* tamanhos */

export const SizeRow = styled.div`
  display: grid;
  grid-template-columns: repeat(6, 1fr);
  gap: 0.4rem;
  align-items: end;
`;

export const SizeButton = styled.button<{ $active: boolean }>`
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: flex-end;
  gap: 4px;
  padding: 0.5rem 0.1rem 0.4rem;
  border: 2px solid ${p => (p.$active ? p.theme.colors.vibrant : p.theme.colors.border)};
  border-radius: 14px;
  background: ${p => (p.$active ? 'rgba(0, 174, 239, 0.1)' : 'transparent')};
  color: ${p => (p.$active ? p.theme.colors.royal : p.theme.colors.text)};
  font-family: inherit;
  font-size: 0.72rem;
  font-weight: 700;
  cursor: pointer;
  transition: all 0.2s ease;

  svg {
    width: 100%;
    height: 56px;
  }

  &:hover {
    border-color: ${p => p.theme.colors.vibrant};
  }
  ${focusRing}
`;

/* acabamento */

export const FinishGrid = styled.div`
  display: grid;
  grid-template-columns: repeat(2, 1fr);
  gap: 0.5rem;

  @media (min-width: 480px) {
    grid-template-columns: repeat(4, 1fr);
  }
`;

export const FinishButton = styled.button<{ $active: boolean }>`
  display: flex;
  align-items: center;
  gap: 0.6rem;
  padding: 0.55rem 0.7rem;
  border: 2px solid ${p => (p.$active ? p.theme.colors.vibrant : p.theme.colors.border)};
  border-radius: 14px;
  background: ${p => (p.$active ? 'rgba(0, 174, 239, 0.1)' : 'transparent')};
  color: ${p => p.theme.colors.text};
  font-family: inherit;
  text-align: left;
  cursor: pointer;
  transition: all 0.2s ease;

  strong {
    display: block;
    font-size: 0.88rem;
  }

  small {
    display: block;
    font-size: 0.72rem;
    opacity: 0.7;
  }

  &:hover {
    border-color: ${p => p.theme.colors.vibrant};
  }
  ${focusRing}
`;

export const FinishDot = styled.span<{ $bg: string }>`
  flex: 0 0 auto;
  width: 28px;
  height: 28px;
  border-radius: 50%;
  background: ${p => p.$bg};
  box-shadow: 0 0 0 1px rgba(0, 0, 0, 0.18) inset, 0 2px 4px rgba(0, 0, 0, 0.12);
`;

/* cores */

export const SwatchRow = styled.div`
  display: flex;
  flex-wrap: wrap;
  gap: 0.55rem;
`;

export const Swatch = styled.button<{ $color: string; $active: boolean }>`
  position: relative;
  width: 34px;
  height: 34px;
  padding: 0;
  border-radius: 50%;
  border: 2px solid ${p => p.theme.colors.cardBg};
  background: ${p => p.$color};
  box-shadow: 0 0 0 ${p => (p.$active ? '3px' : '1px')}
    ${p => (p.$active ? p.theme.colors.vibrant : 'rgba(0,0,0,0.22)')};
  cursor: pointer;
  transition: transform 0.15s ease, box-shadow 0.15s ease;

  &:hover {
    transform: scale(1.1);
  }
  ${focusRing}
`;

export const SwatchNone = styled(Swatch)`
  background: repeating-linear-gradient(
    45deg,
    transparent 0 5px,
    rgba(150, 150, 150, 0.35) 5px 7px
  );
`;

export const CustomColor = styled.label<{ $active: boolean }>`
  position: relative;
  display: inline-flex;
  align-items: center;
  justify-content: center;
  width: 34px;
  height: 34px;
  border-radius: 50%;
  background: conic-gradient(#e53935, #ffd21f, #2e9e55, #4fc3f7, #8e4dd0, #e53935);
  box-shadow: 0 0 0 ${p => (p.$active ? '3px' : '1px')}
    ${p => (p.$active ? p.theme.colors.vibrant : 'rgba(0,0,0,0.22)')};
  border: 2px solid ${p => p.theme.colors.cardBg};
  cursor: pointer;
  overflow: hidden;

  input {
    position: absolute;
    inset: -8px;
    width: 60px;
    height: 60px;
    opacity: 0;
    cursor: pointer;
  }

  &:focus-within {
    outline: 3px solid ${p => p.theme.colors.vibrant};
    outline-offset: 2px;
  }
`;

/* controles em geral */

export const Segmented = styled.div`
  display: grid;
  grid-template-columns: repeat(3, 1fr);
  padding: 4px;
  border-radius: 50px;
  background: ${p => p.theme.colors.gray};
`;

export const SegButton = styled.button<{ $active: boolean }>`
  padding: 0.55rem 0.4rem;
  border: none;
  border-radius: 50px;
  background: ${p => (p.$active ? p.theme.colors.royal : 'transparent')};
  color: ${p => (p.$active ? '#fff' : p.theme.colors.text)};
  font-family: inherit;
  font-size: 0.88rem;
  font-weight: 700;
  cursor: pointer;
  transition: all 0.2s ease;
  ${focusRing}
`;

export const Switch = styled.label`
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 1rem;
  font-size: 0.9rem;
  font-weight: 600;
  color: ${p => p.theme.colors.text};
  cursor: pointer;

  input {
    appearance: none;
    -webkit-appearance: none;
    flex: 0 0 auto;
    position: relative;
    width: 44px;
    height: 24px;
    margin: 0;
    border-radius: 24px;
    background: ${p => p.theme.colors.border};
    transition: background 0.2s ease;
    cursor: pointer;
  }

  input::after {
    content: '';
    position: absolute;
    top: 3px;
    left: 3px;
    width: 18px;
    height: 18px;
    border-radius: 50%;
    background: #fff;
    box-shadow: 0 1px 3px rgba(0, 0, 0, 0.3);
    transition: transform 0.2s ease;
  }

  input:checked {
    background: ${p => p.theme.colors.vibrant};
  }

  input:checked::after {
    transform: translateX(20px);
  }

  input:focus-visible {
    outline: 3px solid ${p => p.theme.colors.vibrant};
    outline-offset: 2px;
  }

  input:disabled {
    opacity: 0.4;
    cursor: not-allowed;
  }
`;

export const SliderRow = styled.label`
  display: grid;
  grid-template-columns: 90px 1fr 48px;
  align-items: center;
  gap: 0.75rem;
  font-size: 0.88rem;
  font-weight: 600;
  color: ${p => p.theme.colors.text};

  output {
    text-align: right;
    font-variant-numeric: tabular-nums;
    opacity: 0.75;
  }

  input[type='range'] {
    width: 100%;
    accent-color: ${p => p.theme.colors.vibrant};
    cursor: pointer;
  }
`;

/* estampa */

export const DropZone = styled.div<{ $over: boolean }>`
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 0.35rem;
  padding: 1.4rem 1rem;
  border: 2px dashed ${p => (p.$over ? p.theme.colors.vibrant : p.theme.colors.border)};
  border-radius: 16px;
  background: ${p => (p.$over ? 'rgba(0, 174, 239, 0.08)' : p.theme.colors.gray)};
  text-align: center;
  color: ${p => p.theme.colors.text};
  transition: all 0.2s ease;

  strong {
    font-size: 0.98rem;
  }

  span {
    font-size: 0.8rem;
    opacity: 0.75;
    max-width: 34ch;
  }
`;

export const LogoCard = styled.div`
  display: flex;
  align-items: center;
  gap: 0.9rem;
  padding: 0.7rem;
  border: 1px solid ${p => p.theme.colors.border};
  border-radius: 16px;
`;

export const LogoThumb = styled.div`
  flex: 0 0 auto;
  width: 64px;
  height: 64px;
  border-radius: 12px;
  background:
    conic-gradient(#d9dde3 25%, #fff 0 50%, #d9dde3 0 75%, #fff 0) 0 0 / 14px 14px;
  display: flex;
  align-items: center;
  justify-content: center;
  overflow: hidden;

  img {
    max-width: 100%;
    max-height: 100%;
    object-fit: contain;
  }
`;

export const LogoMeta = styled.div`
  flex: 1;
  min-width: 0;

  strong {
    display: block;
    font-size: 0.88rem;
    overflow: hidden;
    text-overflow: ellipsis;
    white-space: nowrap;
  }

  span {
    display: block;
    margin-top: 2px;
    font-size: 0.78rem;
    opacity: 0.75;
  }
`;

export const LinkButton = styled.button`
  padding: 0.3rem 0.2rem;
  border: none;
  background: none;
  color: ${p => p.theme.colors.royal};
  font-family: inherit;
  font-size: 0.82rem;
  font-weight: 700;
  text-decoration: underline;
  cursor: pointer;
  ${focusRing}
`;

export const Notice = styled.p<{ $tone?: 'error' | 'ok' }>`
  padding: 0.6rem 0.8rem;
  border-radius: 12px;
  font-size: 0.84rem;
  font-weight: 600;
  background: ${p => (p.$tone === 'error' ? 'rgba(229, 57, 53, 0.12)' : 'rgba(0, 174, 239, 0.12)')};
  color: ${p => (p.$tone === 'error' ? '#d32f2f' : p.theme.colors.royal)};
`;

export const PhraseGrid = styled.div`
  display: flex;
  flex-wrap: wrap;
  gap: 0.45rem;
`;

export const PhraseChip = styled.button<{ $active: boolean }>`
  max-width: 100%;
  padding: 0.45rem 0.8rem;
  border: 2px solid ${p => (p.$active ? p.theme.colors.vibrant : p.theme.colors.border)};
  border-radius: 50px;
  background: ${p => (p.$active ? p.theme.colors.vibrant : 'transparent')};
  color: ${p => (p.$active ? '#fff' : p.theme.colors.text)};
  font-family: inherit;
  font-size: 0.8rem;
  font-weight: 600;
  white-space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis;
  cursor: pointer;
  transition: all 0.2s ease;

  &:hover {
    border-color: ${p => p.theme.colors.vibrant};
  }
  ${focusRing}
`;

export const TextArea = styled.textarea`
  width: 100%;
  min-height: 92px;
  padding: 0.75rem 0.9rem;
  border: 2px solid ${p => p.theme.colors.border};
  border-radius: 14px;
  background: ${p => p.theme.colors.background};
  color: ${p => p.theme.colors.text};
  font-family: inherit;
  font-size: 0.95rem;
  line-height: 1.4;
  resize: vertical;

  &:focus {
    outline: none;
    border-color: ${p => p.theme.colors.vibrant};
  }
`;

export const FontRow = styled.div`
  display: grid;
  grid-template-columns: repeat(4, 1fr);
  gap: 0.4rem;
`;

export const FontButton = styled.button<{ $active: boolean; $family: string }>`
  padding: 0.55rem 0.2rem;
  border: 2px solid ${p => (p.$active ? p.theme.colors.vibrant : p.theme.colors.border)};
  border-radius: 12px;
  background: ${p => (p.$active ? 'rgba(0, 174, 239, 0.1)' : 'transparent')};
  color: ${p => p.theme.colors.text};
  font-family: '${p => p.$family}', sans-serif;
  font-size: 1.05rem;
  cursor: pointer;
  ${focusRing}
`;

/* pedido */

export const Summary = styled.dl`
  display: grid;
  grid-template-columns: auto 1fr;
  gap: 0.5rem 1rem;
  padding: 1rem 1.1rem;
  border-radius: 16px;
  background: ${p => p.theme.colors.gray};
  font-size: 0.9rem;

  dt {
    font-weight: 700;
  }

  dd {
    text-align: right;
    margin: 0;
    overflow-wrap: anywhere;
  }
`;

export const QtyRow = styled.div`
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  gap: 0.5rem;

  input {
    width: 100px;
    padding: 0.5rem 0.8rem;
    border: 2px solid ${p => p.theme.colors.border};
    border-radius: 50px;
    background: ${p => p.theme.colors.background};
    color: ${p => p.theme.colors.text};
    font-family: inherit;
    font-size: 0.9rem;
    font-weight: 600;
    text-align: center;

    &:focus {
      outline: none;
      border-color: ${p => p.theme.colors.vibrant};
    }
  }
`;

const pill = css`
  display: flex;
  align-items: center;
  justify-content: center;
  gap: 0.6rem;
  width: 100%;
  padding: 0.95rem 1.5rem;
  border: 2px solid transparent;
  border-radius: 50px;
  font-family: inherit;
  font-size: 1rem;
  font-weight: 700;
  cursor: pointer;
  transition: all 0.25s ease;

  &:disabled {
    opacity: 0.55;
    cursor: wait;
  }
`;

export const WhatsButton = styled.button`
  ${pill}
  background: linear-gradient(135deg, #25d366, #128c4a);
  color: #fff;
  box-shadow: 0 4px 15px rgba(37, 211, 102, 0.35);

  &:hover:not(:disabled) {
    transform: translateY(-2px);
    box-shadow: 0 8px 22px rgba(37, 211, 102, 0.45);
  }
  ${focusRing}
`;

export const OutlineButton = styled.button`
  ${pill}
  background: transparent;
  border-color: ${p => p.theme.colors.royal};
  color: ${p => p.theme.colors.royal};

  &:hover:not(:disabled) {
    background: ${p => p.theme.colors.royal};
    color: #fff;
  }
  ${focusRing}
`;

export const ButtonStack = styled.div`
  display: flex;
  flex-direction: column;
  gap: 0.6rem;
`;

export const FinePrint = styled.p`
  font-size: 0.8rem;
  line-height: 1.5;
  opacity: 0.7;
  color: ${p => p.theme.colors.text};
`;

export const VisuallyHidden = styled.input`
  position: absolute;
  width: 1px;
  height: 1px;
  overflow: hidden;
  clip: rect(0 0 0 0);
  white-space: nowrap;
`;

export const FooterWrap = styled.div`
  position: relative;
`;
