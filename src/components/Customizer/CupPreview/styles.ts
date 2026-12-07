import styled from 'styled-components';

export const Svg = styled.svg`
  display: block;
  width: 100%;
  height: 100%;
  user-select: none;
  -webkit-user-select: none;
`;

export const ArtHit = styled.g<{ $dragging: boolean }>`
  cursor: ${p => (p.$dragging ? 'grabbing' : 'grab')};
  touch-action: none;

  &:focus {
    outline: none;
  }
`;
